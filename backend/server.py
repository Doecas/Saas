from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    credits: int = 50  # Starting credits
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class GeneratedContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    content_type: str  # 'social', 'article', 'product'
    platform: Optional[str] = None  # For social posts: 'linkedin', 'twitter', 'facebook', 'instagram'
    input_params: dict
    output: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SocialPostRequest(BaseModel):
    platform: str  # 'linkedin', 'twitter', 'facebook', 'instagram'
    topic: str
    tone: str = "professional"  # professional, casual, funny, inspiring
    language: str = "english"  # Target language for content
    count: int = 1  # Number of variations to generate (1-7)


class ArticleRequest(BaseModel):
    title: str
    keywords: List[str]
    length: str = "medium"  # short, medium, long
    tone: str = "informative"
    language: str = "english"  # Target language for content
    count: int = 1  # Number of variations to generate (1-7)


class ProductDescriptionRequest(BaseModel):
    product_name: str
    features: List[str]
    target_audience: str
    tone: str = "persuasive"
    language: str = "english"  # Target language for content
    count: int = 1  # Number of variations to generate (1-7)


# ==================== AUTH HELPERS ====================

async def get_session_token(request: Request) -> Optional[str]:
    """Get session token from cookies or Authorization header"""
    # First try cookies
    token = request.cookies.get("session_token")
    if token:
        return token
    
    # Fallback to Authorization header
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        return auth_header.split(" ")[1]
    
    return None


async def get_current_user(request: Request) -> User:
    """Get current authenticated user"""
    session_token = await get_session_token(request)
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Check if session exists and is valid
    session_doc = await db.user_sessions.find_one({"session_token": session_token})
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check if session is expired
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    
    if expires_at < datetime.now(timezone.utc):
        await db.user_sessions.delete_one({"session_token": session_token})
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one({"id": session_doc["user_id"]}, {"_id": 0})
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Convert timestamp string back to datetime if needed
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)


# ==================== AUTH ROUTES ====================

@api_router.get("/")
async def root():
    """Health check endpoint"""
    return {"status": "ok", "message": "ContentAI API is running"}


@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Process session_id from Emergent Auth and create backend session"""
    session_id = request.headers.get("X-Session-ID")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    # Exchange session_id for user data
    async with httpx.AsyncClient() as http_client:
        try:
            auth_response = await http_client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            auth_response.raise_for_status()
            user_data = auth_response.json()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to validate session: {str(e)}")
    
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data["email"]}, {"_id": 0})
    
    if existing_user:
        user = User(**existing_user)
    else:
        # Create new user
        user = User(
            email=user_data["email"],
            name=user_data["name"],
            picture=user_data.get("picture")
        )
        
        # Save to database
        user_dict = user.model_dump()
        user_dict['created_at'] = user_dict['created_at'].isoformat()
        await db.users.insert_one(user_dict)
    
    # Create backend session
    session_token = user_data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = UserSession(
        user_id=user.id,
        session_token=session_token,
        expires_at=expires_at
    )
    
    # Save session
    session_dict = session.model_dump()
    session_dict['expires_at'] = session_dict['expires_at'].isoformat()
    session_dict['created_at'] = session_dict['created_at'].isoformat()
    await db.user_sessions.insert_one(session_dict)
    
    # Set httpOnly cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 60 * 60,  # 7 days
        path="/"
    )
    
    return {
        "user": user.model_dump(),
        "session_token": session_token
    }


@api_router.get("/auth/me")
async def get_me(user: User = Depends(get_current_user)):
    """Get current user info"""
    return user


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = await get_session_token(request)
    
    if session_token:
        # Delete session from database
        await db.user_sessions.delete_one({"session_token": session_token})
    
    # Clear cookie
    response.delete_cookie(key="session_token", path="/")
    
    return {"message": "Logged out successfully"}


# ==================== CONTENT GENERATION HELPERS ====================

async def generate_with_ai(prompt: str, model: str = "gpt-4o-mini") -> str:
    """Generate content using Emergent LLM"""
    try:
        chat = LlmChat(
            api_key=os.environ.get("EMERGENT_LLM_KEY"),
            session_id=str(uuid.uuid4()),
            system_message="You are an expert content creator who writes engaging, high-quality content."
        ).with_model("openai", model)
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return response
    except Exception as e:
        logging.error(f"AI generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Content generation failed: {str(e)}")


async def deduct_credit(user_id: str) -> bool:
    """Deduct one credit from user. Returns True if successful, False if insufficient credits"""
    result = await db.users.update_one(
        {"id": user_id, "credits": {"$gt": 0}},
        {"$inc": {"credits": -1}}
    )
    return result.modified_count > 0


# ==================== CONTENT GENERATION ROUTES ====================

@api_router.post("/generate/social")
async def generate_social_post(
    request: SocialPostRequest,
    user: User = Depends(get_current_user)
):
    """Generate social media post(s)"""
    # Validate count
    count = min(max(request.count, 1), 7)  # Ensure between 1 and 7
    
    # Check if user has enough credits
    user_doc = await db.users.find_one({"id": user.id}, {"_id": 0})
    if user_doc["credits"] < count:
        raise HTTPException(status_code=402, detail=f"Insufficient credits. Need {count}, have {user_doc['credits']}")
    
    # Build prompt based on platform
    platform_specs = {
        "linkedin": "professional LinkedIn post (max 3000 chars, use 3-5 relevant hashtags)",
        "twitter": "concise Twitter/X post (max 280 chars, engaging and punchy)",
        "facebook": "Facebook post (conversational, max 63,206 chars but keep under 500 for engagement)",
        "instagram": "Instagram caption (creative, use 10-20 hashtags, emojis encouraged)"
    }
    
    platform_spec = platform_specs.get(request.platform, "social media post")
    
    # Language instruction
    language_instruction = f"Write entirely in {request.language.capitalize()}." if request.language != "english" else ""
    
    prompt = f"""Create a {request.tone} {platform_spec} about: {request.topic}

{language_instruction}

Requirements:
- Match the platform's style and best practices
- Be engaging and authentic
- Include relevant hashtags where appropriate
- Use proper formatting
- Write the entire post in {request.language.capitalize()}
- Make this variation unique and different from others

Generate only the post content, no explanations or meta-commentary."""
    
    # Generate multiple variations
    contents = []
    for i in range(count):
        # Deduct credit
        await deduct_credit(user.id)
        
        # Add variation instruction
        variation_prompt = prompt
        if count > 1:
            variation_prompt += f"\n\nThis is variation {i+1} of {count}. Make it distinctly different from the others."
        
        # Generate content
        output = await generate_with_ai(variation_prompt)
        contents.append(output)
        
        # Save to database
        content = GeneratedContent(
            user_id=user.id,
            content_type="social",
            platform=request.platform,
            input_params=request.model_dump(),
            output=output
        )
        
        content_dict = content.model_dump()
        content_dict['created_at'] = content_dict['created_at'].isoformat()
        await db.generated_content.insert_one(content_dict)
    
    # Get updated credits
    updated_user = await db.users.find_one({"id": user.id}, {"_id": 0})
    
    return {
        "contents": contents,
        "credits_remaining": updated_user["credits"],
        "count": count
    }


@api_router.post("/generate/article")
async def generate_article(
    request: ArticleRequest,
    user: User = Depends(get_current_user)
):
    """Generate blog article(s)"""
    # Validate count
    count = min(max(request.count, 1), 7)  # Ensure between 1 and 7
    
    # Check if user has enough credits
    user_doc = await db.users.find_one({"id": user.id}, {"_id": 0})
    if user_doc["credits"] < count:
        raise HTTPException(status_code=402, detail=f"Insufficient credits. Need {count}, have {user_doc['credits']}")
    
    # Determine word count
    length_specs = {
        "short": "500-800 words",
        "medium": "1000-1500 words",
        "long": "2000-3000 words"
    }
    word_count = length_specs.get(request.length, "1000-1500 words")
    
    keywords_str = ", ".join(request.keywords)
    
    # Language instruction
    language_instruction = f"Write the entire article in {request.language.capitalize()}." if request.language != "english" else ""
    
    prompt = f"""Write a {request.tone} blog article with the following specifications:

Title: {request.title}
Keywords to include: {keywords_str}
Length: {word_count}
Tone: {request.tone}
Language: {request.language.capitalize()}

{language_instruction}

Requirements:
- Create an engaging introduction
- Use clear headings and subheadings
- Include all keywords naturally
- Provide valuable, well-researched information
- End with a strong conclusion
- Format with proper markdown (use ## for headings, **bold** for emphasis, etc.)
- Write the complete article in {request.language.capitalize()}
- Make this variation unique and different from others

Write the complete article:"""
    
    # Generate multiple variations
    contents = []
    for i in range(count):
        # Deduct credit
        await deduct_credit(user.id)
        
        # Add variation instruction
        variation_prompt = prompt
        if count > 1:
            variation_prompt += f"\n\nThis is variation {i+1} of {count}. Make it distinctly different with unique perspectives and examples."
        
        # Generate content
        output = await generate_with_ai(variation_prompt, model="gpt-4o-mini")
        contents.append(output)
        
        # Save to database
        content = GeneratedContent(
            user_id=user.id,
            content_type="article",
            input_params=request.model_dump(),
            output=output
        )
        
        content_dict = content.model_dump()
        content_dict['created_at'] = content_dict['created_at'].isoformat()
        await db.generated_content.insert_one(content_dict)
    
    # Get updated credits
    updated_user = await db.users.find_one({"id": user.id}, {"_id": 0})
    
    return {
        "contents": contents,
        "credits_remaining": updated_user["credits"],
        "count": count
    }


@api_router.post("/generate/product")
async def generate_product_description(
    request: ProductDescriptionRequest,
    user: User = Depends(get_current_user)
):
    """Generate product description(s)"""
    # Validate count
    count = min(max(request.count, 1), 7)  # Ensure between 1 and 7
    
    # Check if user has enough credits
    user_doc = await db.users.find_one({"id": user.id}, {"_id": 0})
    if user_doc["credits"] < count:
        raise HTTPException(status_code=402, detail=f"Insufficient credits. Need {count}, have {user_doc['credits']}")
    
    features_str = "\n".join([f"- {feature}" for feature in request.features])
    
    # Language instruction
    language_instruction = f"Write the entire description in {request.language.capitalize()}." if request.language != "english" else ""
    
    prompt = f"""Create a {request.tone} product description for:

Product Name: {request.product_name}
Target Audience: {request.target_audience}
Language: {request.language.capitalize()}

Key Features:
{features_str}

{language_instruction}

Requirements:
- Write a compelling headline
- Highlight the main benefits (not just features)
- Appeal to the target audience's needs and desires
- Use {request.tone} language
- Include a call-to-action
- Keep it concise but impactful (200-400 words)
- Write the entire description in {request.language.capitalize()}
- Make this variation unique and different from others

Generate the product description:"""
    
    # Generate multiple variations
    contents = []
    for i in range(count):
        # Deduct credit
        await deduct_credit(user.id)
        
        # Add variation instruction
        variation_prompt = prompt
        if count > 1:
            variation_prompt += f"\n\nThis is variation {i+1} of {count}. Use a different angle or approach to make it unique."
        
        # Generate content
        output = await generate_with_ai(variation_prompt)
        contents.append(output)
        
        # Save to database
        content = GeneratedContent(
            user_id=user.id,
            content_type="product",
            input_params=request.model_dump(),
            output=output
        )
        
        content_dict = content.model_dump()
        content_dict['created_at'] = content_dict['created_at'].isoformat()
        await db.generated_content.insert_one(content_dict)
    
    # Get updated credits
    updated_user = await db.users.find_one({"id": user.id}, {"_id": 0})
    
    return {
        "contents": contents,
        "credits_remaining": updated_user["credits"],
        "count": count
    }


@api_router.get("/history")
async def get_history(
    limit: int = 20,
    user: User = Depends(get_current_user)
):
    """Get user's content generation history"""
    history = await db.generated_content.find(
        {"user_id": user.id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    # Convert ISO strings back to datetime objects
    for item in history:
        if isinstance(item.get('created_at'), str):
            item['created_at'] = datetime.fromisoformat(item['created_at'])
    
    return history


@api_router.get("/user/credits")
async def get_credits(user: User = Depends(get_current_user)):
    """Get user's remaining credits"""
    return {"credits": user.credits}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

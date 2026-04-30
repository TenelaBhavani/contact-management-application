from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, EmailStr
from bson import ObjectId
from bson.errors import InvalidId

app = FastAPI()

# ✅ CORS (allow frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ MongoDB connection
client = MongoClient(
    "mongodb+srv://Admin:22B21A4276@cluster0.13gzs.mongodb.net/contact_db?retryWrites=true&w=majority"
)

db = client["contact_db"]
collection = db["contacts"]

# ✅ Model
class Contact(BaseModel):
    first_name: str
    last_name: str
    address: str
    email: EmailStr
    phone: str

# ✅ Serializer
def serialize(contact):
    return {
        "id": str(contact["_id"]),
        "first_name": contact.get("first_name", ""),
        "last_name": contact.get("last_name", ""),
        "address": contact.get("address", ""),
        "email": contact.get("email", ""),
        "phone": contact.get("phone", ""),
    }

# ✅ GET all contacts
@app.get("/contacts")
def get_contacts():
    return [serialize(c) for c in collection.find()]

# ✅ CREATE contact
@app.post("/contacts")
def create_contact(contact: Contact):
    if collection.find_one({"email": contact.email}):
        raise HTTPException(status_code=400, detail="Email already exists")

    result = collection.insert_one(contact.dict())
    return {"id": str(result.inserted_id)}

# ✅ UPDATE contact (FIXED)
@app.put("/contacts/{id}")
def update_contact(id: str, contact: Contact):
    try:
        obj_id = ObjectId(id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID")

    result = collection.update_one(
        {"_id": obj_id},
        {"$set": contact.dict()}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")

    return {"message": "Updated"}

# ✅ DELETE contact (FIXED)
@app.delete("/contacts/{id}")
def delete_contact(id: str):
    try:
        obj_id = ObjectId(id)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid ID")

    result = collection.delete_one({"_id": obj_id})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")

    return {"message": "Deleted"}
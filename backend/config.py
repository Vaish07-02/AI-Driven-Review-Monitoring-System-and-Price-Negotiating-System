# import os
# from dotenv import load_dotenv

# load_dotenv()

# class Config:
#     MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/')
#     DATABASE_NAME = os.getenv('DATABASE_NAME', 'price_negotiator')
#     SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
#     PORT = int(os.getenv('PORT', 5000))
#     DEBUG = os.getenv('FLASK_ENV') == 'development'
    

import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MONGODB_URI = os.getenv('MONGODB_URI')
    DATABASE_NAME = os.getenv('DATABASE_NAME', 'price_negotiator')
    SECRET_KEY = os.getenv('SECRET_KEY')
    PORT = int(os.getenv('PORT', 8000))   # ✅ MATCH .env
    DEBUG = os.getenv('FLASK_ENV') == 'development'

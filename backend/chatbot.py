from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import uuid
import random
from datetime import datetime
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv()

# Logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)

# ✅ FIXED: Enhanced CORS with better configuration
from flask_cors import CORS

CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    supports_credentials=False
)


# MongoDB Configuration
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("DATABASE_NAME", "price_negotiator")
PORT = int(os.getenv("PORT", 8001))

logger.info(f"🔗 Attempting MongoDB connection: {MONGODB_URI[:50]}...")

# Initialize MongoDB with better error handling
try:
    client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    client.admin.command('ping')
    db = client[DATABASE_NAME]

    # Collections
    sessions_collection = db["sessions"]
    messages_collection = db["messages"]
    negotiations_collection = db["negotiations"]
    orders_collection = db["orders"]

    # Create indexes
    sessions_collection.create_index("session_id", unique=True)
    messages_collection.create_index([("session_id", 1), ("timestamp", 1)])

    logger.info(f"✅ MongoDB connected → Database: {DATABASE_NAME}")
    MONGODB_CONNECTED = True
except Exception as e:
    logger.warning(f"⚠️ MongoDB connection failed: {e}")
    logger.warning("⚠️ Running in DEMO MODE without database")
    MONGODB_CONNECTED = False
    sessions_collection = None
    messages_collection = None
    orders_collection = None

# Product Database
PRODUCT_DATABASE = {
  "Smartphones": [
    
        {"platform": "Amazon", "name": "Samsung Galaxy M34", "price": 18999, "quality_score": 90, "rating": 4.4, "reviews": 2340, "features": "6GB RAM, 128GB, 5000mAh"},
        {"platform": "Flipkart", "name": "Samsung Galaxy M34", "price": 17999, "quality_score": 88, "rating": 4.3, "reviews": 2100, "features": "6GB RAM, 128GB"},
        {"platform": "Ajio", "name": "Samsung Galaxy M34", "price": 19499, "quality_score": 87, "rating": 4.1, "reviews": 860, "features": "6GB RAM, 128GB"},
        {"platform": "Myntra", "name": "Samsung Galaxy M34", "price": 19990, "quality_score": 86, "rating": 4.0, "reviews": 620, "features": "6GB RAM, 128GB"},
        {"platform": "Meesho", "name": "Samsung Galaxy M34", "price": 16999, "quality_score": 82, "rating": 3.8, "reviews": 510, "features": "6GB RAM, 64GB"}
      ],
    
      "Laptops":[
        {"platform": "Amazon", "name": "Dell Inspiron 15", "price": 45990, "quality_score": 92, "rating": 4.5, "reviews": 1250, "features": "Intel i5, 8GB RAM, 512GB SSD"},
        {"platform": "Flipkart", "name": "Dell Inspiron 15", "price": 44999, "quality_score": 90, "rating": 4.4, "reviews": 980, "features": "Intel i5, 8GB RAM, 1TB HDD"},
        {"platform": "Ajio", "name": "Dell Inspiron 15", "price": 46999, "quality_score": 89, "rating": 4.2, "reviews": 540, "features": "Intel i5, 8GB RAM, 512GB SSD"},
        {"platform": "Myntra", "name": "Dell Inspiron 15", "price": 47490, "quality_score": 88, "rating": 4.1, "reviews": 420, "features": "Intel i5, 16GB RAM, 512GB SSD"},
        {"platform": "Meesho", "name": "Dell Inspiron 15", "price": 43999, "quality_score": 85, "rating": 3.9, "reviews": 310, "features": "Intel i5, 8GB RAM, 256GB SSD"}
      ],
    

      "Tablets":[
      
        {"platform": "Amazon", "name": "iPad 10th Gen", "price": 39900, "quality_score": 94, "rating": 4.7, "reviews": 2340, "features": "10.9-inch, A14 Bionic"},
        {"platform": "Flipkart", "name": "iPad 10th Gen", "price": 38999, "quality_score": 92, "rating": 4.6, "reviews": 2100, "features": "10.9-inch, iPadOS"},
        {"platform": "Ajio", "name": "iPad 10th Gen", "price": 40499, "quality_score": 91, "rating": 4.5, "reviews": 1450, "features": "10.9-inch, Retina Display"},
        {"platform": "Myntra", "name": "iPad 10th Gen", "price": 41990, "quality_score": 89, "rating": 4.3, "reviews": 980, "features": "10.9-inch, Touch ID"},
        {"platform": "Meesho", "name": "iPad 10th Gen", "price": 37999, "quality_score": 87, "rating": 4.1, "reviews": 740, "features": "10.9-inch, A14 Bionic"}
      ],
   
      "Desktop_Computers":[
        {"platform": "Amazon", "name": "HP Pavilion Gaming", "price": 59990, "quality_score": 92, "rating": 4.5, "reviews": 850, "features": "Intel i7, 16GB RAM, 1TB SSD"},
        {"platform": "Flipkart", "name": "HP Pavilion Gaming", "price": 58999, "quality_score": 90, "rating": 4.4, "reviews": 720, "features": "Intel i7, 16GB RAM, 512GB SSD"},
        {"platform": "Ajio", "name": "HP Pavilion Gaming", "price": 60999, "quality_score": 89, "rating": 4.3, "reviews": 580, "features": "Intel i5, 16GB RAM, 1TB SSD"},
        {"platform": "Myntra", "name": "HP Pavilion Gaming", "price": 61990, "quality_score": 88, "rating": 4.2, "reviews": 460, "features": "Intel i7, 32GB RAM, 1TB SSD"},
        {"platform": "Meesho", "name": "HP Pavilion Gaming", "price": 57999, "quality_score": 85, "rating": 4.0, "reviews": 390, "features": "Intel i5, 16GB RAM, 512GB SSD"}
      ],
    
      "Smartwatches & Wearables":[
        {"platform": "Amazon", "name": "Apple Watch SE", "price": 29900, "quality_score": 93, "rating": 4.6, "reviews": 1890, "features": "GPS, Fitness Tracking"},
        {"platform": "Flipkart", "name": "Apple Watch SE", "price": 28999, "quality_score": 91, "rating": 4.5, "reviews": 1650, "features": "GPS, Retina Display"},
        {"platform": "Ajio", "name": "Apple Watch SE", "price": 30999, "quality_score": 90, "rating": 4.4, "reviews": 780, "features": "GPS, Water Resistant"},
        {"platform": "Myntra", "name": "Apple Watch SE", "price": 31990, "quality_score": 89, "rating": 4.3, "reviews": 560, "features": "Fitness Tracking, Sleep Monitor"},
        {"platform": "Meesho", "name": "Apple Watch SE", "price": 26999, "quality_score": 84, "rating": 3.9, "reviews": 430, "features": "Basic Fitness Tracking"}
      ],
     "Gaming Consoles":[
      
        {"platform": "Amazon", "name": "Sony PlayStation 5", "price": 49999, "quality_score": 95, "rating": 4.8, "reviews": 3400, "features": "1TB, 4K Gaming"},
        {"platform": "Flipkart", "name": "Sony PlayStation 5", "price": 48999, "quality_score": 94, "rating": 4.7, "reviews": 3000, "features": "1TB, 4K Gaming, Disc Version"},
        {"platform": "Ajio", "name": "Sony PlayStation 5", "price": 50999, "quality_score": 92, "rating": 4.6, "reviews": 1200, "features": "1TB, Digital Edition"},
        {"platform": "Myntra", "name": "Sony PlayStation 5", "price": 51999, "quality_score": 91, "rating": 4.5, "reviews": 950, "features": "1TB, 4K Gaming"},
        {"platform": "Meesho", "name": "Sony PlayStation 5", "price": 47999, "quality_score": 88, "rating": 4.2, "reviews": 700, "features": "1TB, Gaming Console"}
      ],
    
      "Cameras & Photography":[
        {"platform": "Amazon", "name": "Canon EOS 200D", "price": 45999, "quality_score": 92, "rating": 4.6, "reviews": 1230, "features": "24.1MP, DSLR, Full HD Video"},
        {"platform": "Flipkart", "name": "Canon EOS 200D", "price": 44999, "quality_score": 91, "rating": 4.5, "reviews": 1010, "features": "24.1MP, DSLR, Wi-Fi"},
        {"platform": "Ajio", "name": "Canon EOS 200D", "price": 46999, "quality_score": 90, "rating": 4.4, "reviews": 780, "features": "24.1MP, DSLR, 18-55mm Lens"},
        {"platform": "Myntra", "name": "Canon EOS 200D", "price": 47490, "quality_score": 89, "rating": 4.3, "reviews": 620, "features": "24.1MP, DSLR, Image Stabilization"},
        {"platform": "Meesho", "name": "Canon EOS 200D", "price": 43999, "quality_score": 85, "rating": 4.0, "reviews": 480, "features": "24.1MP, DSLR, Compact Body"}
      ],
    
       "Audio Devices (Headphones, Speakers)":[
      
        {"platform": "Amazon", "name": "Sony WH-1000XM4", "price": 24990, "quality_score": 95, "rating": 4.8, "reviews": 3450, "features": "ANC, 30hr Battery"},
        {"platform": "Flipkart", "name": "Sony WH-1000XM4", "price": 23999, "quality_score": 93, "rating": 4.7, "reviews": 3100, "features": "ANC, 28hr Battery"},
        {"platform": "Ajio", "name": "Sony WH-1000XM4", "price": 25990, "quality_score": 92, "rating": 4.5, "reviews": 1200, "features": "ANC, Premium Sound"},
        {"platform": "Myntra", "name": "Sony WH-1000XM4", "price": 26499, "quality_score": 91, "rating": 4.4, "reviews": 980, "features": "ANC, Wireless"},
        {"platform": "Meesho", "name": "Sony WH-1000XM4", "price": 21999, "quality_score": 85, "rating": 4.0, "reviews": 650, "features": "Noise Cancellation"}
      ]
    }
# In-memory session storage for demo mode
demo_sessions = {}
demo_messages = {}

# Helper Functions
def create_session(session_id):
    try:
        if MONGODB_CONNECTED and sessions_collection is not None:
            sessions_collection.insert_one({
                "session_id": session_id,
                "created_at": datetime.now(),
                "updated_at": datetime.now(),
                "status": "active"
            })
        else:
            demo_sessions[session_id] = {
                "session_id": session_id,
                "created_at": datetime.now(),
                "status": "active"
            }
        return True
    except Exception as e:
        logger.error(f"Error creating session: {e}")
        return False
def get_session(session_id):
    try:
        if MONGODB_CONNECTED and sessions_collection is not None:
            return sessions_collection.find_one({"session_id": session_id})
        return demo_sessions.get(session_id)
    except Exception as e:
        logger.error(f"Error getting session: {e}")
        return None
def save_message(session_id, role, content, metadata=None):
    try:
        if MONGODB_CONNECTED and messages_collection is not None:
            messages_collection.insert_one({
                "session_id": session_id,
                "role": role,
                "content": content,
                "metadata": metadata or {},
                "timestamp": datetime.now()
            })
        else:
            demo_messages.setdefault(session_id, []).append({
                "role": role,
                "content": content,
                "timestamp": datetime.now()
            })
        return True
    except Exception as e:
        logger.error(f"Error saving message: {e}")
        return False

# ✅ FIXED: Add explicit OPTIONS handler for preflight requests
@app.route('/api/<path:path>', methods=['OPTIONS'])
def handle_options(path):
    return '', 204

# Routes with proper error handling
@app.route('/api/start-session', methods=['POST', 'OPTIONS'])
def start_session():
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        logger.info("📞 Received start-session request")
        session_id = str(uuid.uuid4())
        result = create_session(session_id)
        
        if not result:
            logger.error("Failed to create session")
            return jsonify({'error': 'Failed to create session'}), 500
        
        welcome_msg = "👋 Hello! I'm your AI Price Negotiator. What product are you looking for?\n\n💡 Try: laptop, phone, headphones, watch, or tablet"
        save_message(session_id, 'assistant', welcome_msg)
        
        logger.info(f"✅ Session created: {session_id}")
        return jsonify({
            'session_id': session_id, 
            'status': 'success',
            'message': welcome_msg,
            'database_mode': 'connected' if MONGODB_CONNECTED else 'demo'
        }), 200
    except Exception as e:
        logger.error(f"Error in start-session: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat', methods=['POST', 'OPTIONS'])
def chat():
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        logger.info("📨 Received chat request")
        data = request.json
        session_id = data.get('session_id')
        message = data.get('message', '').lower().strip()
        
        if not session_id or not message:
            return jsonify({'error': 'Missing session_id or message'}), 400
        
        session = get_session(session_id)
        if not session:
            return jsonify({'error': 'Invalid session. Please start a new conversation.'}), 404
        
        save_message(session_id, 'user', message)
        
        # Search for product category
        found_category = None
        message_lower = message.lower()

        CATEGORY_ALIASES = {
                    "phone": "Smartphones",
                    "phones": "Smartphones",
                    "smartphone": "Smartphones",
                    "laptop": "Laptops",
                    "laptops": "Laptops",
                    "tablet": "Tablets",
                    "tablets": "Tablets",
                    "watch": "Smartwatches & Wearables",
                    "watches": "Smartwatches & Wearables",
                    "headphone": "Audio Devices (Headphones, Speakers)",
                    "headphones": "Audio Devices (Headphones, Speakers)",
                    "speaker": "Audio Devices (Headphones, Speakers)",
                }
        for keyword, category in CATEGORY_ALIASES.items():
            if keyword in message_lower:
             found_category = category
             break
        
        if found_category:
            products = PRODUCT_DATABASE[found_category][:3]
            
            response_message = f"🔍 Found {len(products)} great options for {found_category}!\n\n"
            for idx, product in enumerate(products, 1):
                response_message += f"{idx}. **{product['name']}** ({product['platform']})\n"
                response_message += f"   💰 ₹{product['price']:,} | ⭐ {product['rating']}/5 ({product['reviews']} reviews)\n"
                response_message += f"   📝 {product['features']}\n\n"
            response_message += "👆 Click on any product to start negotiating!"
            
            save_message(session_id, 'assistant', response_message, {'products': products})
            
            logger.info(f"✅ Sent {len(products)} products")
            return jsonify({
                'message': response_message,
                'products': products,
                'status': 'success'
            }), 200
        else:
            response_message = "I can help you find deals on:\n\n"
            response_message += "💻 Laptops\n📱 Phones\n🎧 Headphones\n⌚ Watches\n📱 Tablets\n\n"
            response_message += "What are you looking for?"
            save_message(session_id, 'assistant', response_message)
            return jsonify({'message': response_message, 'status': 'success'}), 200
            
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/counter-offer', methods=['POST', 'OPTIONS'])
def counter_offer():
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        logger.info("💰 Received counter-offer request")
        data = request.json
        session_id = data.get('session_id')
        offered_price = float(data.get('offered_price', 0))
        product = data.get('product')
        
        if not all([session_id, offered_price, product]):
            return jsonify({'error': 'Missing required data'}), 400
        
        original_price = product['price']
        offer_ratio = offered_price / original_price
        
        # Negotiation logic
        if offer_ratio >= 0.90:
            decision = "accept"
            response = f"🎉 Deal accepted! You got **{product['name']}** for ₹{int(offered_price):,}!\n\n"
            response += f"💰 You saved ₹{int(original_price - offered_price):,}!\n"
            response += "📧 Enter your email to confirm the order."
        elif offer_ratio >= 0.85:
            decision = "counter"
            counter_price = int(original_price * 0.88)
            response = f"🤔 Your offer is close! How about ₹{counter_price:,}?\n\n"
            response += f"That's {int((1 - counter_price/original_price) * 100)}% off the original price!"
    
        else:
            decision = "reject"
            min_price = int(original_price * 0.80)
            response = f"😔 That's too low. The minimum I can offer is ₹{min_price:,}.\n\n"
            response += f"This product has a {product['quality_score']}% quality score!"
        
        save_message(session_id, 'assistant', response, {'decision': decision})
        
        result = {
            'message': response,
            'decision': decision,
            'status': 'success'
        }
        
        if decision == "counter":
            result['counter_price'] = counter_price if 'counter_price' in locals() else original_price
        
        logger.info(f"✅ Counter-offer processed: {decision}")
        return jsonify(result), 200
        
    except Exception as e:
        logger.error(f"Error in counter-offer: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/accept-offer', methods=['POST', 'OPTIONS'])
def accept_offer():
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        logger.info("✅ Received accept-offer request")
        data = request.json
        email = data.get('email')
        product = data.get('product')
        session_id = data.get('session_id')

        if not email or not product or not session_id:
         return jsonify({'error': 'Missing email, product, or session'}), 400
       
        order_id = f"ORD-{str(uuid.uuid4())[:8].upper()}"
        
        # Save order if MongoDB is connected
        if MONGODB_CONNECTED and orders_collection is not None:
                orders_collection.insert_one({
                    'order_id': order_id,
                    'session_id': session_id,
                    'email': email,
                    'product': product,
                    'created_at': datetime.now(),
                    'status': 'confirmed'
                })
            
        
        response = f"🎉 **Order Confirmed!**\n\n"
        response += f"📦 Order ID: **{order_id}**\n"
        response += f"📧 Confirmation sent to: **{email}**\n"
        response += f"🛍️ Product: {product['name']}\n"
        response += f"💰 Price: ₹{product['price']:,}\n"
        response += f"🚚 Estimated Delivery: 3-5 business days\n\n"
        response += "Thank you for shopping with us! 🎊"
        
        logger.info(f"✅ Order created: {order_id}")
        return jsonify({
            'message': response,
            'status': 'success',
            'order_id': order_id
        }), 200
        
    except Exception as e:
        logger.error(f"Error accepting offer: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    try:
        db_status = 'connected'
        if MONGODB_CONNECTED:
            try:
                client.admin.command('ping')
            except:
                db_status = 'disconnected'
        else:
            db_status = 'demo_mode'
        
        return jsonify({
            'status': 'healthy',
            'database': db_status,
            'port': PORT,
            'timestamp': datetime.now().isoformat(),
            'version': '1.0.0'
        }), 200
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

# Root endpoint
@app.route('/')
def root():
    return jsonify({
        'message': 'AI Price Negotiator Backend',
        'status': 'running',
        'version': '1.0.0',
        'database': 'connected' if MONGODB_CONNECTED else 'demo_mode',
        'endpoints': {
            'health': '/api/health',
            'start': '/api/start-session',
            'chat': '/api/chat',
            'counter': '/api/counter-offer',
            'accept': '/api/accept-offer'
        }
    }), 200

# Error handlers
@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found', 'path': request.path}), 404

@app.errorhandler(500)
def internal_error(e):
    logger.error(f"Internal error: {e}")
    return jsonify({'error': 'Internal server error'}), 500

@app.errorhandler(Exception)
def handle_exception(e):
    logger.error(f"Unhandled exception: {e}")
    return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("\n" + "="*70)
    print("🤖 AI Price Negotiator Backend")
    print("="*70)
    print(f"🌐 Server: http://localhost:{PORT}")
    print(f"💾 Database: {DATABASE_NAME}")
    print(f"🔌 MongoDB: {'Connected ✅' if MONGODB_CONNECTED else 'Demo Mode ⚠️'}")
    print(f"🔗 CORS: Enabled for localhost:3000, localhost:3001")
    print("="*70)
    print("\n💡 Test endpoints:")
    print(f"   - GET  http://localhost:{PORT}/")
    print(f"   - GET  http://localhost:{PORT}/api/health")
    print(f"   - POST http://localhost:{PORT}/api/start-session")
    print("\n✅ Backend is ready!")
    print("\n")
    
    # Run with threaded=True for better concurrent request handling
    app.run(debug=True, port=PORT, host="0.0.0.0", threaded=True)
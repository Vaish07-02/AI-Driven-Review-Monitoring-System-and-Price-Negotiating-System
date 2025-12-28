import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "../Styles/ChatbotPage.css";

export default function ChatbotPage() {
  const [showChat, setShowChat] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [showCounterOffer, setShowCounterOffer] = useState(false);
  const [counterOfferAmount, setCounterOfferAmount] = useState("");
  const [currentProducts, setCurrentProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [error, setError] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [videoStream, setVideoStream] = useState(null);
  const [isVideoConnected, setIsVideoConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const messagesEndRef = useRef(null);
  const localVideoRef = useRef(null);
  const timerRef = useRef(null);

  // ✅ FIXED: Use port 8001 to match backend
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8001";

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [videoStream]);

  // ✅ FIXED: Auto-play local video when stream is ready
  useEffect(() => {
    if (videoStream && localVideoRef.current) {
      localVideoRef.current.srcObject = videoStream;
      localVideoRef.current.play().catch(err => {
        console.error("Error playing video:", err);
      });
    }
  }, [videoStream]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
 const startConversation = async () => {
  setError(null);
  setIsLoading(true);

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/start-session`,
      {},
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      }
    );

    setSessionId(response.data.session_id);
    setShowChat(true);

    setMessages([
      {
        type: "bot",
        content: response.data.message,
        timestamp: new Date(),
      },
    ]);
  } catch (err) {
    console.error(err);

    if (!err.response) {
      setError(
        "❌ Backend not reachable.\n\n" +
        "✔ Check Flask is running\n" +
        "✔ URL: http://127.0.0.1:8001\n" +
        "✔ No firewall blocking"
      );
    } else {
      setError(`❌ Server error: ${err.response.status}`);
    }
  } finally {
    setIsLoading(false);
  }
};
  const openVideoCall = async () => {
    try {
      console.log("📹 Requesting camera access...");
      
      // ✅ FIXED: Request video and audio with proper constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: {
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 },
          facingMode: "user"
        }, 
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      
      console.log("✅ Camera access granted");
      console.log("📹 Video tracks:", stream.getVideoTracks());
      console.log("🎤 Audio tracks:", stream.getAudioTracks());
      
      setVideoStream(stream);
      setShowVideoCall(true);
      
      // ✅ FIXED: Set video stream immediately
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        // Force play
        setTimeout(() => {
          localVideoRef.current.play().catch(e => console.error("Play error:", e));
        }, 100);
      }

      // Start call timer
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);

      // Simulate connection to owner
      setTimeout(() => {
        setIsVideoConnected(true);
        
        const botMessage = {
          type: "system",
          content: `📹 Video call connected${selectedProduct ? ' for ' + selectedProduct.name : ''}!\n\n💡 You can now:\n• Discuss product details\n• Negotiate pricing\n• Ask questions live\n• Inspect product quality`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botMessage]);
      }, 2000);

    } catch (err) {
      console.error("❌ Error accessing media devices:", err);
      let errorMsg = "Camera access failed!\n\n";
      
      if (err.name === 'NotAllowedError') {
        errorMsg += "🔒 Permission denied. Please:\n1. Click the camera icon in address bar\n2. Allow camera & microphone\n3. Refresh and try again";
      } else if (err.name === 'NotFoundError') {
        errorMsg += "📷 No camera found. Please connect a camera and try again.";
      } else if (err.name === 'NotReadableError') {
        errorMsg += "⚠️ Camera is being used by another application. Please close other apps and try again.";
      } else {
        errorMsg += `Error: ${err.message}`;
      }
      
      alert(errorMsg);
    }
  };

  const closeVideoCall = () => {
    console.log("📞 Closing video call...");
    
    if (videoStream) {
      videoStream.getTracks().forEach(track => {
        track.stop();
        console.log("🛑 Stopped track:", track.kind);
      });
      setVideoStream(null);
    }
    
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    setShowVideoCall(false);
    setIsVideoConnected(false);
    setCallDuration(0);
    setIsMicOn(true);
    setIsVideoOn(true);
    
    const botMessage = {
      type: "bot",
      content: "📞 Video call ended. Thank you for connecting! Feel free to continue shopping or start a new conversation.",
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, botMessage]);
  };

  const toggleMicrophone = () => {
    if (videoStream) {
      const audioTrack = videoStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
        console.log("🎤 Mic:", audioTrack.enabled ? "ON" : "OFF");
      }
    }
  };

  const toggleVideo = () => {
    if (videoStream) {
      const videoTrack = videoStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
        console.log("📹 Video:", videoTrack.enabled ? "ON" : "OFF");
      }
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      type: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/chat`, {
        session_id: sessionId,
        message: inputMessage,
      }, {
        timeout: 10000
      });

      const botMessage = {
        type: "bot",
        content: response.data.message,
        timestamp: new Date(),
        products: response.data.products || null,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (response.data.products && response.data.products.length > 0) {
        setCurrentProducts(response.data.products);
        setShowCounterOffer(false);
        setSelectedProduct(null);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        type: "bot",
        content: "Sorry, I encountered an error. Please check your backend connection.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setError("Communication error. Is the backend running on port 8001?");
    } finally {
      setIsLoading(false);
    }
  };

  const selectPlatform = (product) => {
    setSelectedProduct(product);
    setShowCounterOffer(true);
    
    const botMessage = {
      type: "bot",
      content: `Great choice! 🎉\n\n✅ Selected:\n**${product.name}** from ${product.platform}\n💰 Current Price: ₹${product.price.toLocaleString()}\n⭐ Quality Score: ${product.quality_score}%\n📊 Rating: ${product.rating}/5 (${product.reviews} reviews)\n📝 ${product.features}\n\nNow you can:\n• Make a counter offer\n• Accept current price\n• Start video call with seller`,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, botMessage]);
  };

  const submitCounterOffer = async () => {
    if (!counterOfferAmount || isLoading || !selectedProduct) {
      alert("Please enter your offer amount");
      return;
    }

    const offerAmount = parseFloat(counterOfferAmount);
    
    if (isNaN(offerAmount) || offerAmount <= 0) {
      alert("Please enter a valid price");
      return;
    }

    const savingsAmount = selectedProduct.price - offerAmount;
    const savingsPercent = ((savingsAmount / selectedProduct.price) * 100).toFixed(1);

    const userMessage = {
      type: "user",
      content: `Counter offer: ₹${offerAmount.toLocaleString()} (Save ₹${savingsAmount.toLocaleString()} - ${savingsPercent}% off)`,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/counter-offer`, {
        session_id: sessionId,
        offered_price: offerAmount,
        product: selectedProduct,
      }, {
        timeout: 10000
      });

      const botMessage = {
        type: "bot",
        content: response.data.message,
        timestamp: new Date(),
        decision: response.data.decision,
      };

      setMessages((prev) => [...prev, botMessage]);
      setCounterOfferAmount("");

      if (response.data.decision === "counter" && response.data.counter_price) {
        setSelectedProduct(prev => ({
          ...prev,
          price: response.data.counter_price
        }));
      }

      if (response.data.decision === "accept") {
        setShowEmailInput(true);
      }
    } catch (error) {
      console.error("Error submitting counter offer:", error);
      const errorMessage = {
        type: "bot",
        content: "Failed to process your offer. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const acceptOffer = async () => {
    if (!selectedProduct) {
      alert("No product selected");
      return;
    }

    if (!userEmail || !userEmail.includes('@')) {
      alert("Please enter a valid email address");
      return;
    }

    const userMessage = {
      type: "user",
      content: `✅ Accept offer for ${selectedProduct.name} at ₹${selectedProduct.price.toLocaleString()}\n📧 Email: ${userEmail}`,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/accept-offer`, {
        session_id: sessionId,
        product: selectedProduct,
        email: userEmail,
      }, {
        timeout: 10000
      });

      const botMessage = {
        type: "bot",
        content: response.data.message,
        timestamp: new Date(),
        orderConfirmed: true,
      };

      setMessages((prev) => [...prev, botMessage]);
      setShowCounterOffer(false);
      setSelectedProduct(null);
      setShowEmailInput(false);
      setUserEmail("");
      setCurrentProducts([]);
    } catch (error) {
      console.error("Error accepting offer:", error);
      alert("Failed to process order. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const connectToOwner = () => {
    const botMessage = {
      type: "bot",
      content: "📞 Connecting to support team...\n\n📧 Email: support@pricenegotiator.com\n📱 Phone: +91-1800-123-4567\n⏰ Available: Mon-Sat, 9AM-6PM",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, botMessage]);
  };

  const endChat = () => {
    const botMessage = {
      type: "bot",
      content: "Thank you for using our AI Price Negotiator! Have a great day! 👋",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    
    setTimeout(() => {
      setShowChat(false);
      setMessages([]);
      setSessionId(null);
      setSelectedProduct(null);
      setCurrentProducts([]);
      setError(null);
      setShowCounterOffer(false);
    }, 2000);
  };

  // Video Call Interface
  if (showVideoCall) {
    return (
      <div className="video-call-overlay">
        <div className="video-call-container">
          <div className="video-call-header">
            <div className="header-info">
              <h2>🎥 Live Video Call{selectedProduct && ` - ${selectedProduct.name}`}</h2>
              <div className="call-status">
                <span className="call-duration">⏱️ {formatDuration(callDuration)}</span>
                {isVideoConnected && <span className="connected-badge">● Connected</span>}
              </div>
            </div>
            <button className="close-call-btn" onClick={closeVideoCall} title="End Call">✕</button>
          </div>

          <div className="video-call-content">
            <div className="video-grid">
              <div className="video-container remote-video">
                {isVideoConnected ? (
                  <div className="simulated-remote-video">
                    <div className="avatar-large">👨‍💼</div>
                    <div className="seller-info">
                      <h3>Product Owner</h3>
                      <p>✅ Online</p>
                    </div>
                  </div>
                ) : (
                  <div className="video-placeholder">
                    <div className="connecting-animation">
                      <div className="spinner"></div>
                      <p className="waiting-text">Connecting to seller...</p>
                    </div>
                  </div>
                )}
                <div className="video-label">Seller</div>
              </div>

              <div className="video-container local-video">
                {/* ✅ FIXED: Always render video element, control visibility with CSS */}
                <video 
                  ref={localVideoRef} 
                  className="video-element" 
                  autoPlay 
                  playsInline 
                  muted
                  style={{ 
                    display: isVideoOn ? 'block' : 'none',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                {!isVideoOn && (
                  <div className="video-off-placeholder">
                    <div className="avatar-large">👤</div>
                    <p>Camera Off</p>
                  </div>
                )}
                <div className="video-label">You</div>
              </div>
            </div>

            {selectedProduct && (
              <div className="call-sidebar">
                <div className="product-info-card">
                  <h3>📦 Discussion Topic</h3>
                  <div className="product-details">
                    <p><strong>Product:</strong> {selectedProduct.name}</p>
                    <p><strong>Platform:</strong> {selectedProduct.platform}</p>
                    <p><strong>Price:</strong> ₹{selectedProduct.price.toLocaleString()}</p>
                    <p><strong>Rating:</strong> {selectedProduct.rating}⭐</p>
                    <p><strong>Quality:</strong> {selectedProduct.quality_score}%</p>
                  </div>
                </div>

                <div className="call-tips">
                  <h4>💡 Negotiation Tips</h4>
                  <ul>
                    <li>✅ Be polite and respectful</li>
                    <li>✅ Ask about product condition</li>
                    <li>✅ Discuss bulk discounts</li>
                    <li>✅ Inquire about warranty</li>
                    <li>✅ Confirm delivery timeline</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="video-controls">
            <button 
              className={`control-btn ${isMicOn ? 'active' : 'muted'}`}
              onClick={toggleMicrophone}
              title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
            >
              {isMicOn ? "🎤" : "🔇"}
            </button>
            <button 
              className={`control-btn ${isVideoOn ? 'active' : 'muted'}`}
              onClick={toggleVideo}
              title={isVideoOn ? "Turn Off Camera" : "Turn On Camera"}
            >
              {isVideoOn ? "📹" : "📷"}
            </button>
            <button className="control-btn end-call-btn" onClick={closeVideoCall}>
              📞 End Call
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Landing Page
  if (!showChat) {
    return (
      <div className="chatbot-container">
        <div className="top-text">
          <span>✅ AI-Powered Negotiation</span>
          <span>✅ Multi-Platform Search</span>
        </div>
        <h1 className="main-heading">
          Smart Shopping with <span className="highlight">AI Chatbot</span>
        </h1>
        <p className="sub-text">
          Search products across platforms and negotiate prices with AI
        </p>
        {error && (
          <div className="error-banner" style={{ whiteSpace: 'pre-line' }}>⚠️ {error}</div>
        )}
        <div className="button-group">
          <button 
            className="btn primary" 
            onClick={startConversation}
            disabled={isLoading}
          >
            {isLoading ? "Connecting..." : "Start Conversation"}
          </button>
          <button className="btn secondary" onClick={openVideoCall}>
            Live Video Call 🎥
          </button>
        </div>
        <div className="chatbot-image-container">
          <img
            src="https://png.pngtree.com/png-clipart/20240727/original/pngtree-3d-robot-chatbot-ai-servers-technology-png-image_15647837.png"
            alt="AI Chatbot"
            className="chatbot-image"
          />
        </div>
      </div>
    );
  }

  // Chat Interface
  return (
    <div className="chat-interface">
      <div className="chat-header">
        <h2>🤖 AI Price Negotiator</h2>
        <div className="header-actions">
          <button className="icon-btn" onClick={connectToOwner} disabled={isLoading}>
            👤 Support
          </button>
          <button className="icon-btn" onClick={openVideoCall}>
            📹 Video Call
          </button>
          <button className="icon-btn end-btn" onClick={endChat} disabled={isLoading}>
            ✖ End
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message" style={{ whiteSpace: 'pre-line' }}>⚠️ {error}</div>
      )}

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            <div className="message-content">
              {msg.content.split("\n").map((line, i) => (
                <p key={i}>{line}</p>
              ))}

              {msg.products && (
                <div className="products-list">
                  <h4 className="select-platform-title">
                    🏪 Choose Your Platform:
                  </h4>
                  {msg.products.map((product, idx) => (
                    <div 
                      key={idx} 
                      className={`product-card ${selectedProduct?.platform === product.platform ? 'selected' : ''}`}
                      onClick={() => selectPlatform(product)}
                    >
                      <div className="product-header">
                        <h4>{product.name}</h4>
                        {selectedProduct?.platform === product.platform && (
                          <span className="selected-badge">✓ Selected</span>
                        )}
                      </div>
                      <p className="platform">🏪 {product.platform}</p>
                      <p className="price">💰 ₹{product.price.toLocaleString()}</p>
                      <p className="quality">⭐ Quality: {product.quality_score}%</p>
                      <p className="rating">📊 {product.rating}⭐ ({product.reviews} reviews)</p>
                      <p className="features">📝 {product.features}</p>
                      <button className="select-btn">
                        {selectedProduct?.platform === product.platform ? '✓ Selected' : 'Select This'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <span className="timestamp">
              {msg.timestamp.toLocaleTimeString()}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="message bot">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showCounterOffer && selectedProduct && (
        <div className="action-buttons">
          {showEmailInput && (
            <input
              type="email"
              placeholder="Enter email for order confirmation..."
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              className="email-input"
            />
          )}
          <div className="counter-offer-section">
            <input
              type="number"
              placeholder={`Your offer (Current: ₹${selectedProduct.price.toLocaleString()})`}
              value={counterOfferAmount}
              onChange={(e) => setCounterOfferAmount(e.target.value)}
              className="counter-input"
              disabled={isLoading}
            />
            <button
              className="action-btn counter-btn"
              onClick={submitCounterOffer}
              disabled={!counterOfferAmount || isLoading}
            >
              💰 Make Offer
            </button>
          </div>
          <button 
            className="action-btn accept-btn" 
            onClick={acceptOffer}
            disabled={isLoading || !userEmail}
          >
            ✅ Accept ₹{selectedProduct.price.toLocaleString()}
          </button>
        </div>
      )}

      <div className="chat-input-container">
        <input
          type="text"
          placeholder="Type product name (laptop, phone, headphones)..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          disabled={isLoading}
          className="chat-input"
        />
        <button
          className="send-btn"
          onClick={sendMessage}
          disabled={!inputMessage.trim() || isLoading}
        >
          Send 📤
        </button>
      </div>
    </div>
  );
}
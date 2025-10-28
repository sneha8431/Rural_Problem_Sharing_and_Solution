import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const AdminContactMessages = () => {
    const [messages, setMessages] = useState([]);
    const [filteredMessages, setFilteredMessages] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [isHovering, setIsHovering] = useState(null);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await axios.get('http://localhost:8000/api/contact/all', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                });
                setMessages(res.data);
                setFilteredMessages(res.data);
                setIsLoading(false);
            } catch (error) {
                console.error('Error fetching messages:', error);
                setIsLoading(false);
            }
        };

        fetchMessages();
    }, []);

    useEffect(() => {
        const results = messages.filter(message =>
            message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            message.message.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredMessages(results);
    }, [searchTerm, messages]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });

        const sortedMessages = [...filteredMessages].sort((a, b) => {
            if (a[key] < b[key]) {
                return direction === 'asc' ? -1 : 1;
            }
            if (a[key] > b[key]) {
                return direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
        setFilteredMessages(sortedMessages);
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '↕';
        return sortConfig.direction === 'asc' ? '↑' : '↓';
    };

    const handleMessageClick = (message) => {
        setSelectedMessage(selectedMessage?.id === message.id ? null : message);
    };

    const handleMarkAsRead = (id) => {
        setMessages(messages.map(msg => 
            msg.id === id ? { ...msg, isRead: true } : msg
        ));
        setFilteredMessages(filteredMessages.map(msg => 
            msg.id === id ? { ...msg, isRead: true } : msg
        ));
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                when: "beforeChildren",
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5
            }
        }
    };

    const cardVariants = {
        hover: {
            y: -5,
            boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
            transition: { duration: 0.3 }
        },
        tap: {
            scale: 0.98,
            transition: { duration: 0.2 }
        }
    };

    return (
        <div className="messages-container">
            <style>
                {`
                    .messages-container {
                        max-width: 1200px;
                        margin: 0 auto;
                        padding: 2rem;
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background: linear-gradient(135deg, #f5faf7 0%, #e4e8eb 100%);
                        min-height: 100vh;
                    }
                    
                    .messages-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 2rem;
                        flex-wrap: wrap;
                        gap: 1rem;
                    }
                    
                    .messages-title {
                        color: #2e7d32;
                        font-size: 2.5rem;
                        position: relative;
                        padding-bottom: 0.5rem;
                        margin: 0;
                        font-weight: 700;
                    }
                    
                    .messages-title::after {
                        content: '';
                        position: absolute;
                        bottom: 0;
                        left: 0;
                        width: 100px;
                        height: 4px;
                        background: linear-gradient(90deg, #2e7d32, #4caf50);
                        border-radius: 2px;
                    }
                    
                    .search-box {
                        padding: 0.75rem 1.5rem;
                        border: 2px solid rgba(46, 125, 50, 0.3);
                        border-radius: 30px;
                        font-size: 1rem;
                        min-width: 250px;
                        transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                        background: rgba(255,255,255,0.9);
                    }
                    
                    .search-box:focus {
                        outline: none;
                        border-color: #2e7d32;
                        box-shadow: 0 4px 15px rgba(46, 125, 50, 0.3);
                        transform: scale(1.02);
                    }
                    
                    .search-box::placeholder {
                        color: rgba(46, 125, 50, 0.5);
                    }
                    
                    .messages-count {
                        color: #2e7d32;
                        font-size: 0.9rem;
                        margin-top: 0.5rem;
                        background: rgba(255,255,255,0.7);
                        padding: 0.5rem 1rem;
                        border-radius: 20px;
                        display: inline-block;
                        backdrop-filter: blur(5px);
                    }
                    
                    .messages-controls {
                        display: flex;
                        gap: 1rem;
                        margin-bottom: 1.5rem;
                        flex-wrap: wrap;
                    }
                    
                    .sort-btn {
                        background: white;
                        border: 2px solid rgba(46, 125, 50, 0.2);
                        border-radius: 30px;
                        padding: 0.6rem 1.2rem;
                        cursor: pointer;
                        transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        font-weight: 600;
                        color: #2e7d32;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.05);
                    }
                    
                    .sort-btn:hover {
                        transform: translateY(-3px);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                        border-color: rgba(46, 125, 50, 0.4);
                    }
                    
                    .sort-btn.active {
                        background: linear-gradient(135deg, #2e7d32, #4caf50);
                        color: white;
                        border-color: transparent;
                        box-shadow: 0 4px 15px rgba(46, 125, 50, 0.4);
                    }
                    
                    .loading-spinner {
                        display: inline-block;
                        width: 3rem;
                        height: 3rem;
                        border: 4px solid rgba(46, 125, 50, 0.1);
                        border-radius: 50%;
                        border-top-color: #2e7d32;
                        border-bottom-color: #4caf50;
                        animation: spin 1s ease-in-out infinite;
                        margin: 2rem auto;
                        display: block;
                    }
                    
                    .no-messages {
                        text-align: center;
                        color: #2e7d32;
                        font-size: 1.2rem;
                        padding: 2rem;
                        background: rgba(255,255,255,0.8);
                        border-radius: 15px;
                        backdrop-filter: blur(5px);
                        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
                        border: 1px solid rgba(46, 125, 50, 0.1);
                    }
                    
                    .message-card {
                        border: 1px solid rgba(46, 125, 50, 0.1);
                        border-radius: 12px;
                        padding: 1.5rem;
                        margin-bottom: 1.5rem;
                        background: rgba(255,255,255,0.9);
                        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
                        transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                        cursor: pointer;
                        position: relative;
                        overflow: hidden;
                        backdrop-filter: blur(5px);
                    }
                    
                    .message-card::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 4px;
                        height: 100%;
                        background: linear-gradient(to bottom, #2e7d32, #4caf50);
                        transform: scaleY(0);
                        transform-origin: top;
                        transition: transform 0.4s ease-out;
                    }
                    
                    .message-card:hover::before {
                        transform: scaleY(1);
                    }
                    
                    .message-card.unread {
                        border-left: 4px solid #2e7d32;
                        background: linear-gradient(90deg, rgba(46, 125, 50, 0.05) 0%, rgba(255,255,255,0.9) 20%);
                    }
                    
                    .message-card:hover {
                        transform: translateY(-5px) scale(1.01);
                        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                    }
                    
                    .message-card p {
                        margin: 0.5rem 0;
                        color: #2e7d32;
                        line-height: 1.6;
                        transition: color 0.3s ease;
                    }
                    
                    .message-card:hover p {
                        color: #1b5e20;
                    }
                    
                    .message-card strong {
                        color: #2e7d32;
                        font-weight: 700;
                        transition: color 0.3s ease;
                    }
                    
                    .message-card:hover strong {
                        color: #1b5e20;
                    }
                    
                    .message-details {
                        margin-top: 1rem;
                        padding-top: 1rem;
                        border-top: 1px dashed rgba(46, 125, 50, 0.3);
                    }
                    
                    .message-meta {
                        display: flex;
                        justify-content: space-between;
                        color: #2e7d32;
                        font-size: 0.9rem;
                        margin-bottom: 0.5rem;
                        opacity: 0.8;
                    }
                    
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                    
                    @keyframes float {
                        0% { transform: translateY(0px); }
                        50% { transform: translateY(-5px); }
                        100% { transform: translateY(0px); }
                    }
                    
                    .message-card.unread {
                        animation: float 3s ease-in-out infinite;
                    }
                    
                    /* Responsive styles */
                    @media (max-width: 768px) {
                        .messages-container {
                            padding: 1.5rem;
                        }
                        
                        .messages-header {
                            flex-direction: column;
                            align-items: flex-start;
                        }
                        
                        .messages-title {
                            font-size: 2rem;
                        }
                        
                        .message-card {
                            padding: 1.2rem;
                        }
                    }
                    
                    @media (max-width: 480px) {
                        .messages-title {
                            font-size: 1.8rem;
                            padding-bottom: 0.3rem;
                            margin-bottom: 0.5rem;
                            width: 100%;
                            text-align: center;
                        }
                        
                        .messages-title::after {
                            left: 50%;
                            transform: translateX(-50%);
                        }
                        
                        .search-box {
                            width: 100%;
                            min-width: auto;
                        }
                        
                        .message-card p {
                            font-size: 0.9rem;
                        }
                        
                        .messages-controls {
                            flex-direction: column;
                            gap: 0.8rem;
                        }
                        
                        .sort-btn {
                            width: 100%;
                            justify-content: center;
                        }
                    }
                `}
            </style>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="messages-header"
            >
                <h2 className="messages-title">Contact Messages</h2>
                <motion.input
                    type="text"
                    className="search-box"
                    placeholder="🔍 Search messages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    whileFocus={{ 
                        scale: 1.02,
                        boxShadow: "0 4px 15px rgba(46, 125, 50, 0.3)"
                    }}
                />
            </motion.div>
            
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="messages-count"
            >
                📊 Showing {filteredMessages.length} of {messages.length} messages
            </motion.div>
            
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="messages-controls"
            >
                <motion.button 
                    className={`sort-btn ${sortConfig.key === 'name' ? 'active' : ''}`}
                    onClick={() => handleSort('name')}
                    onMouseEnter={() => setIsHovering('name')}
                    onMouseLeave={() => setIsHovering(null)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    variants={itemVariants}
                >
                    {isHovering === 'name' ? '👤' : '👤'} Sort by Name {getSortIndicator('name')}
                </motion.button>
                <motion.button 
                    className={`sort-btn ${sortConfig.key === 'email' ? 'active' : ''}`}
                    onClick={() => handleSort('email')}
                    onMouseEnter={() => setIsHovering('email')}
                    onMouseLeave={() => setIsHovering(null)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    variants={itemVariants}
                >
                    {isHovering === 'email' ? '📧' : '📧'} Sort by Email {getSortIndicator('email')}
                </motion.button>
                <motion.button 
                    className={`sort-btn ${sortConfig.key === 'createdAt' ? 'active' : ''}`}
                    onClick={() => handleSort('createdAt')}
                    onMouseEnter={() => setIsHovering('date')}
                    onMouseLeave={() => setIsHovering(null)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    variants={itemVariants}
                >
                    {isHovering === 'date' ? '📅' : '📅'} Sort by Date {getSortIndicator('createdAt')}
                </motion.button>
            </motion.div>
            
            {isLoading ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="loading-spinner"
                ></motion.div>
            ) : filteredMessages.length === 0 ? (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="no-messages"
                >
                    📭 No messages found matching your search.
                </motion.p>
            ) : (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {filteredMessages.map((msg, index) => (
                        <motion.div
                            key={index}
                            className={`message-card ${msg.isRead ? '' : 'unread'}`}
                            onClick={() => handleMessageClick(msg)}
                            onMouseEnter={() => setIsHovering(msg.id)}
                            onMouseLeave={() => setIsHovering(null)}
                            variants={itemVariants}
                            whileHover="hover"
                            whileTap="tap"
                            layout
                        >
                            <div className="message-meta">
                                <span><strong>👤 From:</strong> {msg.name} &lt;{msg.email}&gt;</span>
                                <span>📅 {new Date(msg.createdAt).toLocaleString()}</span>
                            </div>
                            <p><strong>📌 Subject:</strong> {msg.subject}</p>
                            
                            <AnimatePresence>
                                {selectedMessage?.id === msg.id && (
                                    <motion.div
                                        className="message-details"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <p><strong>📱 Phone:</strong> {msg.phone || 'Not provided'}</p>
                                        <p><strong>💬 Message:</strong> {msg.message}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </div>
    );
};

export default AdminContactMessages;
# Community Connect - Full Stack Application

## 🌟 Project Overview

Community Connect is a social platform designed to help individuals who have moved away from their hometowns for work or education stay connected with their cultural roots. The platform enables users to find and join communities based on cultural, regional, or linguistic backgrounds, organize cultural events, share local recipes, and interact through a dedicated social feed.

### 🎯 Key Features
- **Community Management**: Create, join, and manage cultural communities
- **Social Feed**: Share posts and experiences within communities
- **Event Management**: Organize and participate in cultural events
- **User Profiles**: Personalized user profiles with hometown information
- **Admin Dashboard**: Comprehensive data management interface

## 🏗️ Project Structure

### Frontend (React)
```
community-connect/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── common/          # Reusable UI components
│   │   ├── auth/           # Authentication components
│   │   ├── communities/    # Community-related components
│   │   ├── posts/          # Post management components
│   │   └── events/         # Event management components
│   ├── pages/              # Main application pages
│   ├── context/            # React context for state management
│   ├── services/           # API service layers
│   ├── hooks/              # Custom React hooks
│   ├── utils/              # Utility functions and constants
│   └── styles/             # CSS stylesheets
└── configuration files
```

### Backend (Spring Boot - To be implemented)
```
backend/
├── src/main/java/
│   ├── controller/         # REST API controllers
│   ├── service/           # Business logic layer
│   ├── repository/        # Data access layer
│   ├── entity/            # JPA entities
│   ├── dto/               # Data transfer objects
│   └── config/            # Configuration classes
├── src/main/resources/
│   └── application.properties
└── pom.xml
```

## 🚀 Frontend Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation
1. Clone the repository
2. Navigate to the frontend directory
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000 in your browser

### Frontend Features
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Professional interface with smooth animations
- **State Management**: React Context for authentication
- **API Integration**: Axios for HTTP requests
- **Routing**: React Router for navigation

## 🔧 Backend Development Guide

### Database Schema

#### User Table
```sql
CREATE TABLE user (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uname VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    birth_date DATE,
    phone_numbers VARCHAR(20),

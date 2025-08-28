# AdvisorConnect GenAI - Hackathon POC

A comprehensive AI-powered advisor routing and collaboration platform that intelligently matches queries to advisors and facilitates hybrid AI-human answer generation.

## 🚀 Features

- **Smart Query Routing**: AI-powered classification and semantic matching to route queries to the best advisors
- **Hybrid AI-Human Workspace**: Collaborative environment for AI draft generation and advisor refinement
- **Real-time Dashboard**: Live advisor skill heatmaps, query complexity distribution, and performance metrics
- **Adaptive Learning**: Continuous feedback loop that updates advisor profiles and routing algorithms
- **Modern UI**: React frontend with Material-UI and Tailwind CSS for responsive design

## 🏗️ Architecture

```
advisorconnect/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Configuration and utilities
│   │   ├── models/         # Database models
│   │   ├── services/       # Business logic
│   │   └── ai/             # AI/ML integration
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── utils/          # Utilities
└── data/                   # Sample data and migrations
```

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database operations
- **OpenAI API**: GPT and embeddings for AI features
- **SQLite**: Lightweight database for POC
- **WebSockets**: Real-time collaboration

### Frontend
- **React**: UI framework
- **Material-UI**: Component library
- **Tailwind CSS**: Utility-first CSS framework
- **Recharts**: Data visualization
- **React Router**: Client-side routing

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- OpenAI API key

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
export OPENAI_API_KEY="your-openai-api-key"
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Database Setup
```bash
cd backend
python -m app.core.init_db
```

## 📊 Demo Flow

1. **Query Submission**: User submits a query through the web interface
2. **AI Classification**: System analyzes query for domain, complexity, and policy relevance
3. **Smart Routing**: AI matches query to best advisor(s) based on expertise and availability
4. **Hybrid Workspace**: AI generates draft response, advisor refines and collaborates
5. **Feedback Loop**: User provides feedback, system updates advisor profiles and routing

## 🔧 Configuration

### Environment Variables
```bash
OPENAI_API_KEY=your-openai-api-key
DB_URL=sqlite:///./advisorconnect.db
```

### Sample Data
The system comes pre-loaded with:
- 10 sample advisors with diverse skill profiles
- Sample queries across different domains
- Historical performance data

## 📈 Dashboard Features

- **Advisor Skill Heatmap**: Visual representation of advisor expertise areas
- **Query Complexity Distribution**: Analysis of query difficulty patterns
- **Real-time Load Monitoring**: Advisor availability and workload tracking
- **Performance Metrics**: Success rates and response quality scores

## 🤝 Contributing

This is a hackathon POC designed to demonstrate:
- End-to-end AI integration
- Real-time collaboration
- Intelligent routing algorithms
- Modern full-stack development

## 📝 License

MIT License - Feel free to use this POC for learning and development purposes.

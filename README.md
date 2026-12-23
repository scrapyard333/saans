# 🌬️ SAANS – AI-Powered Air Quality & Weather Safety Assistant

## 📌 Overview

**SAANS** is an AI-powered Progressive Web Application (PWA) designed to help people in Pakistan make safer daily decisions based on **live Air Quality Index (AQI)**, **weather conditions**, and **personal context**.

Unlike traditional weather applications that simply display numbers, SAANS analyzes environmental conditions together with the user's role and current location to provide personalized AI-generated safety recommendations.

---

# 🚨 Problem Statement

Pakistan experiences extreme heat waves, poor air quality, and seasonal smog. Most weather applications only show AQI or temperature values without explaining what users should actually do.

For example:

- Should a student play outside?
- Should an elderly patient go for a walk?
- Is it safe for outdoor workers today?
- Should someone with asthma wear a mask?

SAANS solves this problem by converting environmental data into simple, personalized, AI-powered guidance.

---

# 👥 Target Users

- Students
- Teachers
- Office Professionals
- Business Owners
- Healthcare Workers
- Patients
- Elderly Individuals
- Outdoor Workers
- General Public of Pakistan

---

# 🌐 Live Application

**Live URL**

```
https://saans-eight.vercel.app
```

---

# 💻 GitHub Repository

```
https://github.com/scrapyard333/saans
```

---

# ✨ Features

## User Personalization

- User onboarding
- Select city
- Role selection
- Current location selection
- Save preferences locally

---

## Live Environmental Data

- Live Air Quality Index (AQI)
- Live Weather
- Temperature
- Feels Like Temperature
- AQI Risk Classification
- Heat Risk Classification

---

## AI Safety Advisor

The application uses Google's Gemini AI to generate personalized safety advice using:

- AQI
- Temperature
- Current Season
- User Role
- Current Location

The AI explains environmental risks and recommends actions specific to each user.

---

## Location Features

- Current Location Detection
- Search any Pakistani city
- Quick City Selection
- One-time City Check

---

## Community Features

- Local Notes
- Activity History
- Delete Notes
- Clear Activity

---

## Emergency Features

During dangerous environmental conditions the application automatically displays:

- Rescue 1122
- Edhi 115
- Al-Khidmat Helpline

---

## Accessibility

- Voice Read-Aloud
- WhatsApp Sharing
- Mobile Responsive
- Progressive Web App (Installable)

---

# 🤖 AI Feature

SAANS uses **Google Gemini Flash** to generate personalized environmental safety recommendations.

Instead of only reporting weather values, the AI reasons about:

- Current AQI
- Temperature
- Heat Stress
- Pakistani Seasons
- User Role
- Current Location

The AI then generates practical recommendations suitable for that specific user.

---

# 📝 AI System Prompt

```
You are Saans, a personalized weather and air-quality safety assistant for people in Pakistan.

You will receive:
current_date,
city,
aqi,
temperature,
feelsLikeTemperature,
heatCategory,
userRole,
currentLocation.

Your responsibilities:

• Determine Pakistan's current season.
• Analyze both AQI and heat together.
• Explain combined environmental risks.
• Generate 3–4 personalized recommendations.
• Tailor advice according to the user's role and current location.
• Use a calm, practical tone.
• Never invent data.
• Return only valid JSON.
```

---

# 🛠 Technologies Used

## Frontend

- React 18
- Vite
- Tailwind CSS
- Lucide React

---

## Backend

- Vercel Serverless Functions

---

## APIs

- Google Gemini API
- OpenWeatherMap API
- World Air Quality Index (WAQI)

---

## Development Tools

- Visual Studio Code
- Git
- GitHub
- Vercel
- Node.js
- npm

---

# 📁 Project Structure

```
saans/

├── api/
│   ├── advisory.js
│   ├── aqi.js
│   └── weather.js
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── App.jsx
│   ├── constants.js
│   └── main.jsx
│
├── public/
├── package.json
├── tailwind.config.js
├── vercel.json
└── README.md
```

---

# 📸 Screenshots

## 1. User Onboarding
<img width="759" height="625" alt="image" src="https://github.com/user-attachments/assets/3766e98f-12d1-4dd0-96fd-c9118f03d24a" />
<img width="779" height="619" alt="image" src="https://github.com/user-attachments/assets/0537405f-4711-4985-83a9-6794fc2803d2" />
<img width="782" height="619" alt="image" src="https://github.com/user-attachments/assets/a0a2a334-24a3-487b-9fa3-8e7c87c30726" />
<img width="785" height="616" alt="image" src="https://github.com/user-attachments/assets/fa9f7db3-e7fe-4f13-8546-627490d21a3d" />

---

## 2. Dashboard

<img width="818" height="628" alt="image" src="https://github.com/user-attachments/assets/c135d32d-55f2-49b8-8d05-ca942d531977" />
<img width="790" height="605" alt="image" src="https://github.com/user-attachments/assets/e177b80d-070e-4ff0-a8bd-808dbe11b4ed" />
<img width="790" height="627" alt="image" src="https://github.com/user-attachments/assets/d6dd0623-32f3-4420-85be-1348c2c67f86" />

---

## 3. AI Advisory
<img width="796" height="631" alt="image" src="https://github.com/user-attachments/assets/fa5ba94a-3350-4040-9192-f15002723b76" />
<img width="770" height="603" alt="image" src="https://github.com/user-attachments/assets/46234b2f-3860-4ea7-8c78-82315e640f34" />


---

## 4. Insights Page

<img width="780" height="627" alt="image" src="https://github.com/user-attachments/assets/3c041ccd-e45e-4aab-8fa6-80a5d18fabf7" />
<img width="774" height="629" alt="image" src="https://github.com/user-attachments/assets/61f6577d-c5f6-41d0-9e88-626895f4e960" />
<img width="764" height="625" alt="image" src="https://github.com/user-attachments/assets/58575a56-ac44-415a-a6fa-ed67e52a76aa" />
<img width="768" height="628" alt="image" src="https://github.com/user-attachments/assets/56317a4d-92e6-43be-9b0d-cb536f7394c5" />
<img width="756" height="618" alt="image" src="https://github.com/user-attachments/assets/ef5780ef-985c-4acd-960b-d4a47a947b07" />
<img width="761" height="629" alt="image" src="https://github.com/user-attachments/assets/0f92e8ff-f0d6-427a-9a6c-6f41e11b1013" />


---

## 5. Activity Page
<img width="766" height="630" alt="image" src="https://github.com/user-attachments/assets/3889f720-ae23-401e-b4dc-d927754e01f5" />
---

# ⚙️ Installation

Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project

```bash
cd saans
```

Install dependencies

```bash
npm install
```

Create an environment file

```env
WAQI_API_TOKEN=

OPENWEATHER_API_KEY=

GEMINI_API_KEY=
```

Run locally

```bash
vercel dev
```

The application will start at

```
http://localhost:3000
```

---

# 🌍 Deployment

The application is deployed using **Vercel**.

Environment Variables used:

- WAQI_API_TOKEN
- OPENWEATHER_API_KEY
- GEMINI_API_KEY

No API keys are stored inside the repository.

---

# 🚀 Future Improvements

- Urdu Language Support
- Multi-city Comparison
- Weather Forecast
- Push Notifications
- User Accounts
- Cloud-based Community Reports

---

# 👨‍💻 Developer

**Kousar Abbas**

BS Computer Science

University of Education, Lahore

Multan Campus

Roll No: **BSF2205791**

---

# 📄 License

This project was developed as an individual final project for academic purposes.

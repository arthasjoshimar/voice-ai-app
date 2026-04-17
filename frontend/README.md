# Voice AI App - Frontend

This is the frontend interface for the Voice AI Application. It uses the Web Speech API to capture user voice input, sends it to the backend, and displays the streaming response.

## Technologies
- React 18
- TypeScript
- Vite
- Web Speech API

## Features
- **Voice Recognition**: Click the microphone or press `Space` to start/stop listening.
- **Auto Mode**: Automatically sends the prompt when you end a sentence with a question mark.
- **Keyboard Shortcuts**: 
  - `Space`: Toggle microphone
  - `Shift`: Reset/Clear transcript
  - `Enter`: Send manual request (when auto mode is off)
- **Device Selection**: Choose your preferred audio input and output devices.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Note on Speech Recognition
This app relies on `webkitSpeechRecognition`, which is fully supported in Google Chrome and Microsoft Edge. Other browsers (like Firefox or Safari) may have limited or no support for the native Speech API.

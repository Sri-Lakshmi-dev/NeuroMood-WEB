const startBtn = document.getElementById('start-btn');
const welcomePage = document.getElementById('welcome-page');
const detectorPage = document.getElementById('detector-page');
const emojiDisplay = document.getElementById('emoji-display');
const expressionText = document.getElementById('expression-text');

const emojiMap = {
  happy: "😄",
  sad: "😢",
  angry: "😠",
  disgusted: "🤢",
  surprised: "😲",
  fearful: "😨",
  neutral: "😐"
};

startBtn.onclick = () => {
  welcomePage.classList.add('hidden');
  detectorPage.classList.remove('hidden');
  startDetection();
  console.log("Starting webcam and loading models...");
navigator.mediaDevices.getUserMedia({ video: {} })
  .then(stream => {
    console.log("Webcam stream received!");
    video.srcObject = stream;
  })
  .catch(err => {
    console.error('Webcam access denied:', err);
  });

};

async function startDetection() {
  const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
  await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);

  const video = document.getElementById('video');
  navigator.mediaDevices.getUserMedia({ video: {} })
    .then(stream => video.srcObject = stream)
    .catch(err => {
      console.error('Camera error:', err);
      expressionText.textContent = 'Camera not accessible';
    });

  video.addEventListener('play', () => {
    const canvas = faceapi.createCanvasFromMedia(video);
    document.body.append(canvas);
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
      const detections = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
      if (detections && detections.expressions) {
        const expression = Object.entries(detections.expressions).reduce((a, b) => a[1] > b[1] ? a : b)[0];
        emojiDisplay.textContent = emojiMap[expression] || "😐";
        expressionText.textContent = `You look ${expression}!`;
      }
    }, 1000);
  });
}

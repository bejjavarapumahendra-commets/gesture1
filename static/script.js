const videoElement = document.getElementById('video');
const canvasElement = document.getElementById('canvas');
const canvasCtx = canvasElement.getContext('2d');
const output = document.getElementById('gesture-output');

canvasElement.width = 640;
canvasElement.height = 480;

function detectGesture(landmarks) {
    const thumb = landmarks[4];
    const index = landmarks[8];

    if (thumb.y < index.y) {
        return "Thumbs Up 👍";
    } else {
        return "Hand Detected ✋";
    }
}

function onResults(results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    if (results.multiHandLandmarks) {
        for (const landmarks of results.multiHandLandmarks) {
            const gesture = detectGesture(landmarks);
            output.innerText = "Gesture: " + gesture;

            for (const point of landmarks) {
                canvasCtx.beginPath();
                canvasCtx.arc(point.x * 640, point.y * 480, 5, 0, 2 * Math.PI);
                canvasCtx.fillStyle = "red";
                canvasCtx.fill();
            }
        }
    } else {
        output.innerText = "Gesture: None";
    }

    canvasCtx.restore();
}

const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

hands.onResults(onResults);

const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
});

camera.start();

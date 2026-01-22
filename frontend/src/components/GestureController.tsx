import { useEffect, useRef, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

export const GestureController = () => {
    const { camera } = useThree();
    const videoRef = useRef<HTMLVideoElement>(document.createElement("video"));
    const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(null);
    const lastVideoTimeRef = useRef(-1);

    // Initialize MediaPipe HandLandmarker
    useEffect(() => {
        const init = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
                );
                const landmarker = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 1
                });
                setHandLandmarker(landmarker);
                console.log("HandLandmarker loaded");
            } catch (e) {
                console.error("Failed to load HandLandmarker", e);
            }
        };
        init();
    }, []);

    // Start Webcam
    useEffect(() => {
        const startWebcam = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                videoRef.current.srcObject = stream;
                videoRef.current.play();
                videoRef.current.style.display = "none"; // Hide the video element
                document.body.appendChild(videoRef.current); // Append to DOM to ensure it plays
            } catch (e) {
                console.error("Webcam access denied", e);
            }
        };
        startWebcam();

        return () => {
            // Cleanup: stop streams and remove video element
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
                tracks.forEach(track => track.stop());
            }
            if (videoRef.current.parentNode) {
                videoRef.current.parentNode.removeChild(videoRef.current);
            }
        };
    }, []);

    // Process Frames
    useFrame(() => {
        if (!handLandmarker || !videoRef.current || videoRef.current.readyState < 2) return;

        // Process only when new frame is available
        if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = videoRef.current.currentTime;

            const results = handLandmarker.detectForVideo(videoRef.current, performance.now());

            if (results.landmarks && results.landmarks.length > 0) {
                const landmarks = results.landmarks[0];

                // Use Index finger tip (index 8) for mapping
                // Landmarks are normalized [0, 1]
                // 0,0 is top-left, 1,1 is bottom-right
                const x = landmarks[8].x;
                const y = landmarks[8].y;

                // Map x (0-1) to Azimuth (Left-Right rotation)
                // Invert X because webcam is mirrored usually
                const targetAzimuth = (1 - x) * Math.PI * 2;

                // Map y (0-1) to Polar (Up-Down rotation)
                // Restrict polar angle to avoid flipping (e.g., 0.1 to 3.0 radians)
                const targetPolar = Math.max(0.1, Math.min(Math.PI - 0.1, y * Math.PI));

                // Smoothly interpolate camera position
                // We use spherical coordinates logic roughly
                // X = radius * sin(polar) * cos(azimuth)
                // Z = radius * sin(polar) * sin(azimuth)
                // Y = radius * cos(polar)

                const radius = 15; // Distance from center

                // Simple lerp for smoothness
                const currentX = camera.position.x;
                const currentY = camera.position.y;
                const currentZ = camera.position.z;

                const desiredX = radius * Math.sin(targetPolar) * Math.cos(targetAzimuth);
                const desiredY = radius * Math.cos(targetPolar);
                const desiredZ = radius * Math.sin(targetPolar) * Math.sin(targetAzimuth);

                camera.position.x += (desiredX - currentX) * 0.1;
                camera.position.y += (desiredY - currentY) * 0.1;
                camera.position.z += (desiredZ - currentZ) * 0.1;

                camera.lookAt(0, 0, 0);
            }
        }
    });

    return null;
};

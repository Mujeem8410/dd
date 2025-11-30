import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useParams } from "react-router-dom";

export default function DoctorVideoCall() {
    const { roomId } = useParams();
    const [status, setStatus] = useState("Connecting...");
    const localVideo = useRef();
    const remoteVideo = useRef();
    const socket = useRef();
    const pc = useRef();

    useEffect(() => {
        init();
        return () => {
            socket.current?.disconnect();
            pc.current?.close();
        };
    }, []);

    async function init() {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.current.srcObject = stream;

        socket.current = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
        socket.current.emit("join-video-room", roomId);

        pc.current = new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun1.l.google.com:19302" },
                { urls: "stun:stun2.l.google.com:19302" },
                {
                    urls: "turn:openrelay.metered.ca:80",
                    username: "openrelay",
                    credential: "openrelay"
                }
            ],
        });

        stream.getTracks().forEach((track) => pc.current.addTrack(track, stream));

        const remoteStream = new MediaStream();
        remoteVideo.current.srcObject = remoteStream;

        pc.current.ontrack = (event) => {
            event.streams[0].getTracks().forEach((track) => remoteStream.addTrack(track));
            console.log("🎥 Remote track received:", event.track.kind);
            setStatus("Connected");
        };

        pc.current.onicecandidate = ({ candidate }) => {
            if (candidate) socket.current.emit("ice-candidate", candidate, roomId);
        };
        
        // DOCTOR IS THE ANSWERER: Listens for the Offer from Patient
        socket.current.on("offer", async (data) => {
            const desc = typeof data === "string" ? JSON.parse(data) : data;
            if (!desc?.type || !desc?.sdp) return;
            try {
                await pc.current.setRemoteDescription(new RTCSessionDescription(desc));
                const answer = await pc.current.createAnswer();
                await pc.current.setLocalDescription(answer);
                socket.current.emit("answer", pc.current.localDescription, roomId);
            } catch (err) {
                console.error("Error handling offer:", err);
            }
        });

        // Doctor ignores answers
        socket.current.on("answer", (data) => {
            console.warn("Ignoring unexpected answer, Doctor is the designated Answerer.", data);
        });

        socket.current.on("ice-candidate", async (candidate) => {
            try {
                await pc.current.addIceCandidate(candidate);
            } catch (err) { 
                console.error("Error adding received ice candidate", err);      
            }
        });

        // No initial offer creation here.
    }

    return (
        <div className="h-screen bg-black flex flex-col justify-center items-center text-white p-4 relative">
            <h2 className="text-2xl mb-2">Doctor Room: {roomId}</h2>
            <p className="text-lg mb-4">Status: {status}</p>
            
            {/* --- 🌟 STYLING FIX HERE 🌟 --- */}
            <div className="flex w-full max-w-7xl h-3/4 gap-4 mt-4">
                {/* Local Video (Smaller, Top-Right Corner Style) */}
                <video 
                    ref={localVideo} 
                    autoPlay 
                    muted 
                    playsInline 
                    // Remote video ki jagah poori use karein
                    className="absolute top-24 right-8 w-64 h-48 z-10 border-4 border-blue-500 rounded-lg shadow-lg object-cover" 
                />
                
                {/* Remote Video (Main Frame) */}
                <video 
                    ref={remoteVideo} 
                    autoPlay 
                    playsInline 
                    
                    className="w-full h-full border-4 border-green-500 rounded-lg object-contain bg-gray-800" 
                />
            </div>
            {/* ------------------------------- */}
        </div>
    );
}
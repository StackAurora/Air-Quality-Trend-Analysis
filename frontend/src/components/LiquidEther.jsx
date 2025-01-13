import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function LiquidEther({
                                        mouseForce = 20,
                                        cursorSize = 100,
                                        isViscous = false,
                                        viscous = 30,
                                        iterationsViscous = 32,
                                        iterationsPoisson = 32,
                                        dt = 0.014,
                                        BFECC = true,
                                        resolution = 0.5,
                                        isBounce = false,
                                        colors = ['#5227FF', '#FF9FFC', '#B19EEF'],
                                        style = {},
                                        className = '',
                                        autoDemo = true,
                                        autoSpeed = 0.5,
                                        autoIntensity = 2.2,
                                        takeoverDuration = 0.25,
                                        autoResumeDelay = 1000,
                                        autoRampDuration = 0.6
                                    }) {
    const mountRef = useRef(null);
    const webglRef = useRef(null);
    const resizeObserverRef = useRef(null);
    const rafRef = useRef(null);
    const intersectionObserverRef = useRef(null);
    const isVisibleRef = useRef(true);
    const resizeRafRef = useRef(null);

    useEffect(() => {
        if (!mountRef.current) return;

        function makePaletteTexture(stops) {
            let arr;
            if (Array.isArray(stops) && stops.length > 0) {
                if (stops.length === 1) {
                    arr = [stops[0], stops[0]];
                } else {
                    arr = stops;
                }
            } else {
                arr = ['#ffffff', '#ffffff'];
            }
            const w = arr.length;
            const data = new Uint8Array(w * 4);
            for (let i = 0; i < w; i++) {
                const c = new THREE.Color(arr[i]);

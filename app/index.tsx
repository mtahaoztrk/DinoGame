// app/index.tsx
import Matter from 'matter-js';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import Box from '../components/Box';
import Physics from '../components/Physics';

export default function Index() {
    const [running, setRunning] = useState(true);
    const [score, setScore] = useState(0);
    // YENİ: Can State'i
    const [lives, setLives] = useState(3);
    const [gameEngine, setGameEngine] = useState<GameEngine | null>(null);
    const [entities, setEntities] = useState<any>({});

   // app/index.tsx içindeki setupWorld fonksiyonu

const setupWorld = () => {
    const engine = Matter.Engine.create({ enableSleeping: false });
    const world = engine.world;

    const player = Matter.Bodies.rectangle(50, 200, 50, 50);
    (player as any).isInvincible = false;
    (player as any).invincibilityTimer = 0;

    const ground = Matter.Bodies.rectangle(200, 600, 400, 50, { isStatic: true });
    
    // --- DEĞİŞTİRİLECEK SATIR BURASI ---
    // isSensor: true ekleyerek engelin karakteri fiziksel olarak ittirmesini engelliyoruz
    const obstacle = Matter.Bodies.rectangle(800, 555, 40, 40, { 
        isStatic: true, 
        isSensor: true 
    });

    Matter.World.add(world, [player, ground, obstacle]);

    return {
        physics: { engine, world },
        score: { value: 0 }, 
        player: { body: player, size: [50, 50], color: 'blue', renderer: Box },
        ground: { body: ground, size: [400, 50], color: 'green', renderer: Box },
        obstacle: { body: obstacle, size: [40, 40], color: 'red', renderer: Box },
    };
};

    useEffect(() => {
        setEntities(setupWorld());
    }, []);

    const onEvent = (e: any) => {
        if (e.type === "score") {
            setScore((prev) => {
                const newScore = prev + 1;
                if (entities.score) entities.score.value = newScore;
                return newScore;
            });
        } 
        // YENİ: Karakter vurulduğunda çalışacak kod
        else if (e.type === "hit") {
            setLives((prev) => {
                const newLives = prev - 1;
                if (newLives <= 0) {
                    setRunning(false); // Can sıfırlandıysa oyunu bitir
                }
                return newLives;
            });
        }
    };

    const resetGame = () => {
        if (gameEngine) {
            gameEngine.swap(setupWorld());
        }
        setRunning(true);
        setScore(0);
        setLives(3); // YENİ: Tekrar oynarken canı 3'e fulle
    };

    return (
        <View style={styles.container}>
            {/* Üst Bilgi Barı */}
            <View style={styles.header}>
                <Text style={styles.headerText}>Puan: {score}</Text>
                <Text style={styles.headerText}>{'❤️'.repeat(lives)}</Text>
            </View>
            
            {entities.physics && (
                <GameEngine
                    ref={(ref) => setGameEngine(ref)}
                    style={styles.gameContainer}
                    systems={[Physics]}
                    entities={entities}
                    running={running}
                    onEvent={onEvent}
                />
            )}

            {/* KONTROLLER */}
            {running && (
                <View style={styles.controlsContainer}>
                    <TouchableOpacity 
                        style={[styles.controlButton, { backgroundColor: 'rgba(255, 165, 0, 0.3)' }]} 
                        onPressIn={() => gameEngine?.dispatch({ type: "crouch_start" })}
                        onPressOut={() => gameEngine?.dispatch({ type: "crouch_end" })}
                        activeOpacity={0.6}
                    >
                        <Text style={styles.controlText}>⬇️ EĞİL</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.controlButton, { backgroundColor: 'rgba(0, 191, 255, 0.3)' }]} 
                        onPress={() => gameEngine?.dispatch({ type: "jump" })}
                        activeOpacity={0.6}
                    >
                        <Text style={styles.controlText}>⬆️ ZIPLA</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* GAME OVER EKRANI */}
            {!running && (
                <View style={styles.gameOverContainer}>
                    <Text style={styles.gameOverText}>OYUN BİTTİ!</Text>
                    <Text style={styles.finalScoreText}>Skorun: {score}</Text>
                    <TouchableOpacity style={styles.button} onPress={resetGame}>
                        <Text style={styles.buttonText}>Tekrar Oyna</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    gameContainer: { flex: 1 },
    // YENİ: Üst bilgi barı stilleri
    header: {
        position: 'absolute', top: 50, left: 20, right: 20, 
        flexDirection: 'row', justifyContent: 'space-between', zIndex: 1
    },
    headerText: { fontSize: 24, fontWeight: 'bold' },
    
    controlsContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, flexDirection: 'row' },
    controlButton: { flex: 1, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
    controlText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    
    gameOverContainer: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 2 },
    gameOverText: { color: '#e74c3c', fontSize: 48, fontWeight: '900', marginBottom: 10 },
    finalScoreText: { color: 'white', fontSize: 24, marginBottom: 30 },
    button: { backgroundColor: '#2ecc71', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 10 },
    buttonText: { color: 'white', fontSize: 20, fontWeight: 'bold' }
});
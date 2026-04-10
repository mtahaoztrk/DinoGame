// components/Physics.ts
import Matter from "matter-js";

const Physics = (entities: any, { time, dispatch, events }: any) => {
    let engine = entities.physics.engine;
    let player = entities.player.body;
    let obstacle = entities.obstacle.body;

    // 1. Ölümsüzlük Sayacı (Invincibility Timer)
    if (player.isInvincible) {
        player.invincibilityTimer -= 1;
        if (player.invincibilityTimer <= 0) {
            player.isInvincible = false; // Süre dolunca normale dön
        }
    }

    // 2. Çarpışma Algılama (Güncellendi)
    if (!engine.hasCollisionListener) {
        Matter.Events.on(engine, "collisionStart", (event) => {
            event.pairs.forEach((pair: any) => {
                if ((pair.bodyA.id === entities.player.body.id && pair.bodyB.id === entities.obstacle.body.id) ||
                    (pair.bodyB.id === entities.player.body.id && pair.bodyA.id === entities.obstacle.body.id)) {
                    
                    // Sadece karakter ölümsüz DEĞİLSE hasar al
                    if (!entities.player.body.isInvincible) {
                        entities.player.body.isInvincible = true;
                        entities.player.body.invincibilityTimer = 60; // Yaklaşık 1 saniye ölümsüzlük (60 frame)
                        dispatch({ type: "hit" }); // Oyunu bitirme, sadece "vuruldu" sinyali gönder
                    }
                }
            });
        });
        engine.hasCollisionListener = true;
    }

    // 3. Kontroller (Değişmedi)
    if (events.length) {
        events.forEach((e: any) => {
            if (e.type === "jump" && Math.abs(player.velocity.y) < 0.1) {
                Matter.Body.setVelocity(player, { x: player.velocity.x, y: -11 });
            } 
            else if (e.type === "crouch_start" && !player.isCrouching) {
                Matter.Body.scale(player, 1, 0.5); 
                player.isCrouching = true;
            } 
            else if (e.type === "crouch_end" && player.isCrouching) {
                Matter.Body.scale(player, 1, 2); 
                Matter.Body.translate(player, { x: 0, y: -15 }); 
                player.isCrouching = false;
            }
        });
    }

    // 4. Hız Hesaplama (Değişmedi)
    const currentScore = entities.score.value;
    const speed = -(6 + Math.floor(currentScore / 2)); 
    Matter.Body.translate(obstacle, { x: speed, y: 0 });

    // 5. Engel Sıfırlama ve Rastgele Mesafe (Güncellendi)
    if (obstacle.position.x <= -50) {
        const isTopObstacle = Math.random() > 0.5;
        const newY = isTopObstacle ? 515 : 555; 

        // YENİ: Engellerin arasını rastgele aç (800 ile 1300 arasında bir konumdan başlasın)
        const randomExtraDistance = Math.floor(Math.random() * 500);
        Matter.Body.setPosition(obstacle, { x: 800 + randomExtraDistance, y: newY });
        
        dispatch({ type: "score" });
    }

    Matter.Body.setPosition(player, { x: 50, y: player.position.y });
    Matter.Body.setVelocity(player, { x: 0, y: player.velocity.y });

    // 6. Fizik Motorunu Güncelleme
    Matter.Engine.update(engine, time.delta);

    return entities;
};

export default Physics;
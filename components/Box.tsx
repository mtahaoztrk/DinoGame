// components/Box.tsx
import React from 'react';
import { View } from 'react-native';

interface BoxProps {
    body: any;
    size: [number, number];
    color?: string;
}

const Box: React.FC<BoxProps> = ({ body, size, color }) => {
    const width = size[0];
    const height = size[1];

    const x = body.position.x - width / 2;
    const y = body.position.y - height / 2;

    // YENİ: Fizik motorundan gelen "ölümsüzlük" durumunu kontrol et
    const isInvincible = body.isInvincible;

    return (
        <View
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width: width,
                height: height,
                backgroundColor: color || 'red',
                // YENİ: Karakter hasar aldıysa yarı saydam yap
                opacity: isInvincible ? 0.4 : 1, 
            }}
        />
    );
};

export default Box;
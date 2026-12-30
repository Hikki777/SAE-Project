import React, { useEffect, useState } from 'react';
import { BASE_URL } from '../../api/client';
import GenderAvatar from '../GenderAvatar';

export default function UserPhoto({ fotoPath, nombres, sexo, size = 'lg', onError }) {
  const [imageSrc, setImageSrc] = useState(null);

  useEffect(() => {
    let objectUrl;
    let active = true;

    if (!fotoPath) {
      setImageSrc(null);
      return undefined;
    }

    setImageSrc(null);

    const loadPhoto = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/uploads/${fotoPath}?t=${Date.now()}`, {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) return;

        const blob = await response.blob();
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setImageSrc(objectUrl);
      } catch {
        if (active) setImageSrc(null);
      }
    };

    loadPhoto();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fotoPath]);

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };
  const avatarSize = { sm: 20, md: 24, lg: 35, xl: 50 };
  const selectedSize = sizeClasses[size] ? size : 'lg';

  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={nombres}
        className={`${sizeClasses[selectedSize]} rounded-full object-cover border-2 border-blue-100 dark:border-blue-900`}
        onError={() => {
          setImageSrc(null);
          onError?.();
        }}
      />
    );
  }

  return (
    <div className={`${sizeClasses[selectedSize]} rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center border-2 border-blue-100 dark:border-blue-900 overflow-hidden`}>
      <GenderAvatar sexo={sexo} size={avatarSize[selectedSize]} />
    </div>
  );
}

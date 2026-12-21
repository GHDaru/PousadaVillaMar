// Fix: Import React to resolve 'React' namespace for React.ReactNode
import React from 'react';

export interface Room {
  id: string;
  casa: 'frente' | 'fundos';
  name: string;
  description: string;
  features: string[];
  imageUrl: string;
  images?: string[];
  isSuite: boolean;
  airbnbUrl?: string;
}

export interface Amenity {
  icon: React.ReactNode;
  title: string;
  description: string;
}

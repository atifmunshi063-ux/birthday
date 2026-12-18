"use client";

import React from "react";
import SecretRoomMultiplayer from "./SecretRoomMultiplayer";

interface SecretRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SecretRoomModal({ isOpen, onClose }: SecretRoomModalProps) {
  return <SecretRoomMultiplayer isOpen={isOpen} onClose={onClose} />;
}

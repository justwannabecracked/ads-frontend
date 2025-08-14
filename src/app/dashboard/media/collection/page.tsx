"use client";
import React, { useState } from "react";
import Collection from "./Collection";

const CollectionPage = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <Collection isCreateOpen={isCreateOpen} setIsCreateOpen={setIsCreateOpen} />
  );
};

export default CollectionPage;

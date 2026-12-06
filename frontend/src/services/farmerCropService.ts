import { apiRequest } from "./api";

export interface Crop {
  id: string;
  name: string;
  variety: string;
  season: "Kharif" | "Rabi" | "Zaid";
  stage: "Sowing" | "Germination" | "Vegetative" | "Flowering" | "Maturity" | "Harvesting";
  landArea: number;
  sowingDate: string;
  expectedHarvest: string;
  health: "Excellent" | "Good" | "Attention Needed" | "Average" | "Poor";
}

export interface CropRequest {
  name: string;
  variety: string;
  season: Crop["season"];
  stage: Crop["stage"];
  landArea: number;
  sowingDate: string;
  expectedHarvest: string;
  health: Crop["health"];
}

interface CropApiResponse {
  id: number;
  name: string;
  variety: string;
  season: Crop["season"];
  stage: Crop["stage"];
  landArea: number;
  sowingDate: string;
  expectedHarvest: string;
  health: Crop["health"];
}

function mapCrop(crop: CropApiResponse): Crop {
  return {
    ...crop,
    id: String(crop.id),
  };
}

export async function getMyCrops(signal?: AbortSignal): Promise<Crop[]> {
  const crops = await apiRequest<CropApiResponse[]>(
    "/api/farmer/crops",
    { method: "GET", signal }
  );

  return crops.map(mapCrop);
}

export async function addCrop(
  crop: CropRequest
): Promise<Crop> {
  const saved = await apiRequest<CropApiResponse>(
    "/api/farmer/crops",
    {
      method: "POST",
      body: JSON.stringify(crop),
    }
  );

  return mapCrop(saved);
}

export async function updateCrop(
  id: string,
  crop: CropRequest
): Promise<Crop> {
  const saved = await apiRequest<CropApiResponse>(
    `/api/farmer/crops/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(crop),
    }
  );

  return mapCrop(saved);
}

export async function deleteCrop(id: string): Promise<void> {
  await apiRequest<void>(
    `/api/farmer/crops/${id}`,
    { method: "DELETE" }
  );
}
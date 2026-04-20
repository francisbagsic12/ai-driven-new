// utils/getAddress.js

/**
 * Fetches human-readable address from coordinates using server proxy
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<Object>} Address object with village, town, state, display_name, etc.
 */
export default async function getAddress(lat, lng) {
  if (!lat || !lng) {
    console.warn("Invalid coordinates provided to getAddress");
    return {};
  }
  const base_api = "https://ai-server-mongodb.onrender.com";
  try {
    const res = await fetch(
      `${base_api}/api/reverse-geocode?lat=${lat}&lon=${lng}`,
      // In production, change to your deployed backend URL:
      // `https://your-domain.com/api/reverse-geocode?lat=${lat}&lon=${lng}`
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(
        `HTTP ${res.status}: ${errorText || "Failed to fetch address"}`,
      );
    }

    const data = await res.json();

    // Returned structure from our proxy:
    // {
    //   display_name: "Full formatted address",
    //   village: "Barangay name or equivalent",
    //   town: "Municipality / City",
    //   state: "Province / Region",
    //   fullAddress: { ...raw OSM address object }
    // }

    return {
      village: data.village || "",
      town: data.town || "",
      state: data.state || "",
      display_name: data.display_name || "",
      fullAddress: data.fullAddress || {},
    };
  } catch (err) {
    console.error("Reverse geocoding failed:", err.message || err);
    return {
      village: "",
      town: "",
      state: "",
      display_name: "",
      fullAddress: {},
    };
  }
}

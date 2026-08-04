// Detecta automáticamente si hay una URL de producción o usa localhost para desarrollo
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function getProducts() {
  try {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) throw new Error('Error al obtener productos');
    return await response.json();
  } catch (error) {
    console.error("Error de red:", error);
    return [];
  }
}

export async function createProduct(productData) {
  try {
    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      body: productData, // Recibe un objeto FormData para soportar la imagen y los textos
    });
    return await response.json();
  } catch (error) {
    console.error("Error al crear producto:", error);
  }
}

export async function deleteProduct(id) {
  try {
    const response = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE',
    });
    return response.ok;
  } catch (error) {
    console.error("Error al eliminar producto:", error);
  }
}
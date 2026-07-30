import { useState, useEffect, useCallback } from 'react';
import { EXCEL_API_URL } from '../config/constants';

export default function useMenu() {
  const [menu, setMenu] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDynamicMenu = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${EXCEL_API_URL}?action=getMenu`);
      if (!response.ok) throw new Error("Failed to pull dynamic menu stream");
      const data = await response.json();
      setMenu(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDynamicMenu();
  }, [fetchDynamicMenu]);

  const addNewItem = async (category, itemName, description, sizesMap) => {
    try {
      const response = await fetch(EXCEL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: "addMenuItem", category, itemName, description, sizes: sizesMap })
      });
      const result = await response.json();
      if (result.status === "SUCCESS") {
        await fetchDynamicMenu();
        return true;
      }
      throw new Error(result.message);
    } catch (err) {
      alert("Error adding item: " + err.message);
      return false;
    }
  };

  const updateExistingItem = async (category, itemName, description, sizesMap) => {
    try {
      const response = await fetch(EXCEL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: "updateMenuItem", category, itemName, description, sizes: sizesMap })
      });
      const result = await response.json();
      if (result.status === "SUCCESS") {
        await fetchDynamicMenu();
        return true;
      }
      throw new Error(result.message);
    } catch (err) {
      alert("Error updating item: " + err.message);
      return false;
    }
  };

  const deleteItem = async (category, itemName) => {
    try {
      const response = await fetch(EXCEL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: "deleteMenuItem", category, itemName })
      });
      const result = await response.json();
      if (result.status === "SUCCESS") {
        await fetchDynamicMenu();
        return true;
      }
      throw new Error(result.message);
    } catch (err) {
      alert("Error deleting item: " + err.message);
      return false;
    }
  };

  return { menu, loading, error, addNewItem, updateExistingItem, deleteItem, refreshMenu: fetchDynamicMenu };
}

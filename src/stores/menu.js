import axios from "axios";
import { defineStore } from "pinia";

export const useMenuStore = defineStore('menu', {

    state: () => ({
        menus: []
    }),

    getters: {
        getMenus: (state) => state.menus,
    },

    actions: {
        async fetchMenus(token) {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/menus/tree`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                this.menus = response.data; // Assurez-vous que c'est bien le format attendu
                console.log('Fetched menu items:', this.menus);
            } catch (error) {
                console.error('Error fetching menu:', error);
            }
        }
    }
});

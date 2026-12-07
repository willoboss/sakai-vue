import axios from 'axios';
import { defineStore } from 'pinia';

export const useProfileStore = defineStore('profile', {
    state: () => ({
        profiles: [],
        profile: {}
    }),
    getters: {
        getProfile: (state) => state.profile,
        getProfiles: (state) => state.profiles
    },
    actions: {
        async fetchGetProfiles(token) {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/profiles`, {
                    headers: {
                        'Authorization': `Bearer ${token}`

                    }
                });
                this.profiles = response.data;
            } catch (error) {
                console.error('Error fetching profiles:', error);
            }
        }
    }
});


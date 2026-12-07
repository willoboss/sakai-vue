import axios from 'axios';
import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
    state: () => ({
        users: [],
        user: {}
    }),


    getters: {
        getUsers: (state) => state.users,
        getUser: (state) => state.user
    },

    actions: {
        async fetchGetUsersPending(token) {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/pending-validation`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                this.users = response.data;
                console.log('Fetched users:', this.users);
            } catch (error) {
                console.error('Error fetching users:', error);
            }
        },

        async fetchCreateUser(token, userData) {
            try {
                const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/create`, userData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('User saved:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error saving user:', error);
                throw error;
            }
        },

        async fetchUpdateUser(token, userData) {
            try {
                const response = await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/update/${userData.id}`, userData, {
                    headers: {  'Authorization ': `Bearer ${token}` }
                });
                console.log('User updated:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error updating user:', error);
                throw error;
            }
        },

        async fetchDeleteUser(token, userId) {
            try {
                const response = await axios.delete(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/delete/${userId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('User deleted:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error deleting user:', error);
                throw error;
            }
        },

        async  fetchDeleteMultipleUsers(token, userIds) {
            try {
                const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/bulk-delete`, { userIds }, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Users deleted:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error deleting users:', error);
                throw error;
            }
        },

        async fetchValidateMultipleUsers(token, userIds) {
            try {
                const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/bulk-validate`, { userIds }, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Users validated:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error validating users:', error);
                throw error;
            }
        },

         async fetchGetUsers(token) {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/managed`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                this.users = response.data.reverse(); // Reverse the order of users
                console.log('Fetched users:', this.users);
            } catch (error) {
                console.error('Error fetching users:', error);
            }
        },

        async fetchUpdateUserStatus(token, userData) {
            try {
                const response = await axios.put(`${import.meta.env.VITE_API_URL}/api/v1/backoffice/users/${userData.id}/toggle-status`, userData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('User status updated:', response.data);
                return response.data;
            } catch (error) {
                console.error('Error updating user status:', error);
                throw error;
            }
        },

}});

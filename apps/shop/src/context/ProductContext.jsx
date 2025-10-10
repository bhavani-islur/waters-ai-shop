import React, { createContext, useContext, useReducer, useEffect } from 'react';

import {productsAPI } from '../services/api';


const ProductsContext = createContext();


const productsReducer = (state, action) => {

switch (action.type) {

case 'SET_LOADING':

return { ...state, loading: action.payload };

case 'SET_PRODUCTS':

return { ...state, products: action.payload };

case 'SET_SELECTED_PRODUCT':

return { ...state, selectedProduct: action.payload };

case 'SET_ERROR':

return { ...state, error: action.payload };

case 'SET_FILTERS':

return { ...state, filters: { ...state.filters, ...action.payload } };

default:

return state;

}

};


const initialState = {

products: [],

selectedProduct: null,

loading: false,

error: null,

filters: {

category: '',

search: '',

page: 1,

limit: 20,

},

};


export const ProductsProvider = ({ children }) => {

const [state, dispatch] = useReducer(productsReducer, initialState);


// Fetch all products

const fetchProducts = async (filters = {}) => {

dispatch({ type: 'SET_LOADING', payload: true });

dispatch({ type: 'SET_ERROR', payload: null });


try {

const response = await productsAPI.getAll(filters);

if (response.data.success) {

dispatch({ type: 'SET_PRODUCTS', payload: response.data.products });

}

} catch (error) {

dispatch({

type: 'SET_ERROR',

payload: error.response?.data?.error || 'Failed to fetch products',

});

} finally {

dispatch({ type: 'SET_LOADING', payload: false });

}

};


// Fetch single product

const fetchProduct = async (id) => {

dispatch({ type: 'SET_LOADING', payload: true });

dispatch({ type: 'SET_ERROR', payload: null });


try {

const response = await productsAPI.getById(id);

if (response.data.success) {

dispatch({ type: 'SET_SELECTED_PRODUCT', payload: response.data.product });

}

} catch (error) {

dispatch({

type: 'SET_ERROR',

payload: error.response?.data?.error || 'Failed to fetch product',

});

} finally {

dispatch({ type: 'SET_LOADING', payload: false });

}

};


// Update filters

const updateFilters = (newFilters) => {

dispatch({ type: 'SET_FILTERS', payload: newFilters });

};


// Load products on mount

useEffect(() => {

fetchProducts(state.filters);

}, []);


// Reload products when filters change

useEffect(() => {

fetchProducts(state.filters);

}, [state.filters]);


const value = {

...state,

fetchProducts,

fetchProduct,

updateFilters,

};


return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
};


export const useProducts = () => {

const context = useContext(ProductsContext);

if (!context) {

throw new Error('useProducts must be used within a ProductsProvider');

}

return context;

};
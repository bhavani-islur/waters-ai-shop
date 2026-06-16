import React from 'react';

import { useCart } from '../context/CartContext';

import './CartIcon.css';


const CartIcon = ({ onClick }) => {

const { summary } = useCart();


return (

<button className="cart-icon" onClick={onClick}>

<span className="cart-symbol">🛒</span>

{summary.item_count > 0 && (

<span className="cart-badge">

{summary.item_count > 99 ? '99+' : summary.item_count}

</span>

)}

</button>

);

};


export default CartIcon;
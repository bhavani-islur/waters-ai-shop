import React, { useEffect } from 'react';

import { useCart } from '../context/CartContext';

import './Notification.css';


// Notification component displays a notification message with a type (success or error)

// notification is an object that contains the message and the type

// useCart hook is used to access the notification


const Notification = () => {


// get the notification from the cart context

// useCart hook is used to access the notification

// shorthand for const { notification } = useCart();

// uses destructuring assignment to extract the notification object from the cart context

// cart context shares the state with the cart slider

const { notification } = useCart();


// if notification is not available, return null

// if notification is available, render the notification

// the notification is displayed at the top of the screen

// the notification disappears after 3 seconds

// the notification is removed from the state after 5 seconds

if (!notification) return null;


return (

<div className={`notification ${notification.type}`}>

<span className="notification-message">{notification.message}</span>

</div>

);

};


export default Notification;
import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerLicense } from '@syncfusion/ej2-base'
import App from './App.tsx'
import './index.css'

// Registering Syncfusion license key
registerLicense('ORg4AjUWIQA/Gnt2XFhfhQlJHfV5AQmBIYVp/TGpJfl96cVxMZVVBJAtUQF1hT35RdkBjXH5dcnJTT2JaWkZ/');

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)


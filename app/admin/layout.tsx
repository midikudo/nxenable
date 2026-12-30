import type { Metadata } from 'next';
import './hub.css';
export const metadata:Metadata={title:'Business Hub',robots:{index:false,follow:false}};
export default function AdminLayout({children}:{children:React.ReactNode}){return children;}

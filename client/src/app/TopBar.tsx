import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TopBar = ({ children }: { children: ReactNode }) => {

    const navigate = useNavigate();

    return (
        <div className='sticky top-0 z-30 hidden h-10 w-full shrink-0 items-center gap-3 border-b border-b-secondary-100 bg-white px-3 py-8 md:flex'>
            <button onClick={() => navigate(-1)} aria-label="Go back" className='p-2 cursor-pointer hover:bg-secondary-100 rounded-full'>
                <ArrowLeft aria-hidden="true" />
            </button>

            <p className='text-xl w-full'>
                {children}
            </p>
        </div>
    )
};

export default TopBar;
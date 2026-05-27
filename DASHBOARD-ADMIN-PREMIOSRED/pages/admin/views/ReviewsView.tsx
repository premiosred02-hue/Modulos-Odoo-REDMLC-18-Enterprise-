
import React, { useState } from 'react';
import { Review } from '../../../types';

interface ReviewsViewProps {
    reviews: Review[];
    onUpdateReviewStatus?: (id: string, status: 'approved' | 'rejected') => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({ reviews, onUpdateReviewStatus }) => {
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

    const filteredReviews = reviews.filter(r => filter === 'all' || r.status === filter);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-700 border-green-200';
            case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 text-xl">
                        <i className="fas fa-star"></i>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Calificación Media</p>
                        <p className="text-2xl font-black text-slate-900">{averageRating} / 5.0</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 text-xl">
                        <i className="fas fa-check-circle"></i>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Reseñas Aprobadas</p>
                        <p className="text-2xl font-black text-slate-900">{reviews.filter(r => r.status === 'approved').length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 text-xl">
                        <i className="fas fa-clock"></i>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Pendientes de Moderación</p>
                        <p className="text-2xl font-black text-slate-900">{reviews.filter(r => r.status === 'pending').length}</p>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50">
                    <div>
                        <h4 className="font-black text-slate-900 uppercase italic tracking-tighter">Gestión de Reseñas y Feedback</h4>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Modera los comentarios para generar confianza</p>
                    </div>
                    <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                        {['all', 'pending', 'approved', 'rejected'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {f === 'all' ? 'Todas' : f === 'pending' ? 'Pendientes' : f === 'approved' ? 'Aprobadas' : 'Rechazadas'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="divide-y divide-slate-100">
                    {filteredReviews.length > 0 ? filteredReviews.map((review) => (
                        <div key={review.id} className="p-8 hover:bg-slate-50 transition-colors">
                            <div className="flex flex-col md:flex-row gap-8 items-start">
                                {/* User Info */}
                                <div className="w-full md:w-56 shrink-0 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full border-2 border-white shadow-md overflow-hidden bg-slate-100 flex items-center justify-center text-slate-400 font-black">
                                        {review.user_avatar ? (
                                            <img src={review.user_avatar} alt={review.user_name} className="w-full h-full object-cover" />
                                        ) : (
                                            review.user_name.charAt(0)
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-black text-slate-900 text-xs uppercase truncate leading-tight">{review.user_name}</p>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{new Date(review.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                {/* Review Content */}
                                <div className="flex-grow">
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className="flex text-amber-400 text-[10px]">
                                            {[...Array(5)].map((_, i) => (
                                                <i key={i} className={`${i < review.rating ? 'fas' : 'far'} fa-star`}></i>
                                            ))}
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getStatusStyle(review.status)}`}>
                                            {review.status}
                                        </span>
                                        <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">
                                            {review.category}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-600 leading-relaxed italic">
                                        "{review.comment}"
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="w-full md:w-auto flex gap-2">
                                    {review.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => onUpdateReviewStatus?.(review.id, 'approved')}
                                                className="flex-grow md:flex-none px-4 py-2 bg-green-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-green-700 transition shadow-lg shadow-green-100"
                                            >
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => onUpdateReviewStatus?.(review.id, 'rejected')}
                                                className="flex-grow md:flex-none px-4 py-2 bg-white border border-slate-200 text-red-500 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition"
                                            >
                                                Rechazar
                                            </button>
                                        </>
                                    )}
                                    {review.status !== 'pending' && (
                                        <button className="p-2 border border-slate-200 text-slate-400 rounded-lg hover:bg-slate-100 transition">
                                            <i className="fas fa-trash-alt"></i>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="py-24 flex flex-col items-center justify-center text-slate-300">
                            <i className="fas fa-comment-slash text-6xl mb-4 opacity-20"></i>
                            <p className="font-black uppercase tracking-widest text-[10px]">No se han encontrado reseñas</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Public Tip */}
            <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 flex items-center gap-6">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white text-xl">
                    <i className="fas fa-lightbulb"></i>
                </div>
                <div className="text-left">
                    <p className="text-[11px] font-black text-white uppercase tracking-widest leading-none mb-1">Estrategia de Confianza</p>
                    <p className="text-[10px] text-slate-400 font-medium">Las reseñas aprobadas aparecerán automáticamente en el portal público para fomentar la conversión de nuevos usuarios.</p>
                </div>
            </div>
        </div>
    );
};

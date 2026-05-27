
import { useState, useEffect } from 'react';
import defaultData from '../data/default_data.json';

export interface DesignData {
    active_format: string;
    formats: Record<string, any>;
    content: {
        brand: string;
        promo_title: string;
        promo_subtitle: string;
        solidarity_text: string;
        qr_url: string;
        legal_text: string;
        packs: any[];
    };
    ui?: {
        show_partner_logos: boolean;
        border_color: string;
        border_width: string;
        border_style: string;
        border_radius: string;
        show_security_border: boolean;
    };
}

export const useDesign = () => {
    const [design, setDesign] = useState<DesignData>(() => {
        let initial: any = { ...defaultData };
        try {
            const saved = localStorage.getItem('canva_design_v1');
            if (saved && saved.startsWith('{')) {
                initial = JSON.parse(saved);
            }
        } catch (e) {
            console.error("Error loading saved design:", e);
        }

        // Force update formats to ensure 150x50 is available
        initial.formats = defaultData.formats;
        if (initial.active_format === 'banner_50_150') initial.active_format = 'banner_150_50';

        // Ensure UI control fields exist
        if (!initial.ui) {
            initial.ui = {
                show_partner_logos: true,
                border_color: "#f37021",
                border_width: "0px",
                border_style: "solid",
                border_radius: "0px",
                show_security_border: false
            };
        }
        return initial as DesignData;
    });

    useEffect(() => {
        localStorage.setItem('canva_design_v1', JSON.stringify(design));
    }, [design]);

    const updateContent = (field: string, value: any) => {
        setDesign(prev => ({
            ...prev,
            content: {
                ...prev.content,
                [field]: value
            }
        }));
    };

    const updateUI = (field: string, value: any) => {
        setDesign(prev => ({
            ...prev,
            ui: {
                ...prev.ui as any,
                [field]: value
            }
        }));
    };

    const updatePack = (index: number, field: string, value: any) => {
        setDesign(prev => {
            const newPacks = [...prev.content.packs];
            newPacks[index] = { ...newPacks[index], [field]: value };
            return {
                ...prev,
                content: {
                    ...prev.content,
                    packs: newPacks
                }
            };
        });
    };

    const updatePackItem = (packIndex: number, itemIndex: number, value: any) => {
        setDesign(prev => {
            const newPacks = [...prev.content.packs];
            const newItems = [...newPacks[packIndex].items];
            newItems[itemIndex] = value;
            newPacks[packIndex] = { ...newPacks[packIndex], items: newItems };
            return {
                ...prev,
                content: {
                    ...prev.content,
                    packs: newPacks
                }
            };
        });
    };

    const reorderPacks = (startIndex: number, endIndex: number) => {
        setDesign(prev => {
            const newPacks = [...prev.content.packs];
            const [removed] = newPacks.splice(startIndex, 1);
            newPacks.splice(endIndex, 0, removed);
            return {
                ...prev,
                content: {
                    ...prev.content,
                    packs: newPacks
                }
            };
        });
    };

    const changeFormat = (formatId: string) => {
        setDesign(prev => ({ ...prev, active_format: formatId }));
    };

    return { design, updateContent, updateUI, updatePack, updatePackItem, changeFormat, reorderPacks };
};

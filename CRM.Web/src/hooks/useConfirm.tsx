import { useState, useCallback } from 'react';
import ConfirmModal from '../components/modals/ConfirmModal';
import type { ConfirmType } from '../components/modals/ConfirmModal';

interface ConfirmOptions {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: ConfirmType;
}

export const useConfirm = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions | null>(null);
    const [resolver, setResolver] = useState<((value: boolean) => void) | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const confirm = useCallback((opts: ConfirmOptions) => {
        setOptions(opts);
        setIsOpen(true);
        return new Promise<boolean>((resolve) => {
            setResolver(() => resolve);
        });
    }, []);

    const handleConfirm = useCallback(() => {
        if (resolver) {
            resolver(true);
        }
    }, [resolver]);

    const handleCancel = useCallback(() => {
        if (resolver) {
            resolver(false);
        }
        setIsOpen(false);
    }, [resolver]);

    const close = useCallback(() => {
        setIsOpen(false);
        setIsLoading(false);
    }, []);

    const showLoading = useCallback(() => {
        setIsLoading(true);
    }, []);

    const ConfirmComponent = options ? (
        <ConfirmModal
            isOpen={isOpen}
            onClose={handleCancel}
            onConfirm={handleConfirm}
            title={options.title}
            message={options.message}
            confirmText={options.confirmText}
            cancelText={options.cancelText}
            type={options.type}
            isLoading={isLoading}
        />
    ) : null;

    return { confirm, ConfirmComponent, close, showLoading };
};

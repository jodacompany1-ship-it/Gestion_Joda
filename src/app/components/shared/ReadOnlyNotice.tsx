"use client";

import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { PERMISSION_LABELS, type Permission } from "../../types/permissions";

/**
 * Bandeau affiché quand l'utilisateur peut consulter un module sans pouvoir y
 * agir (ex. `hr.view` sans `hr.payroll`). Les boutons concernés sont masqués
 * ou désactivés par le module ; ce bandeau explique pourquoi.
 */
export default function ReadOnlyNotice({ permission }: { permission: Permission }) {
    const t = useTranslations("permissionGate");
    return (
        <div
            role="note"
            className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-300"
        >
            <Lock className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden />
            <span>{t("readOnly", { permission: PERMISSION_LABELS[permission] })}</span>
        </div>
    );
}

"use client";

import { useState } from "react";
import { FileText, AlertCircle, Loader2, ShieldCheck, Phone, Tag } from "lucide-react";
import { registerClaim, ApiError } from "@/services/claimsApi";
import { CreateClaimResponse } from "@/types/claim";

interface ClaimFormProps {
  onSuccess: (claim: CreateClaimResponse, contactEmail: string) => void;
}

interface FormState {
  fullName: string;
  documentId: string;
  email: string;
  phone: string;
  claimType: string;
  description: string;
}

export function ClaimForm({ onSuccess }: ClaimFormProps) {
  const [formData, setFormData] = useState<FormState>({
    fullName: "",
    documentId: "",
    email: "",
    phone: "",
    claimType: "Atencion",
    description: "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Validación local en el cliente alineada exactamente con CreateClaimRequestValidator en .NET
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Nombre completo: 3 a 100 caracteres
    if (!formData.fullName.trim()) {
      errors.fullName = "El nombre completo es obligatorio.";
    } else if (
      formData.fullName.trim().length < 3 ||
      formData.fullName.trim().length > 100
    ) {
      errors.fullName = "El nombre debe tener entre 3 y 100 caracteres.";
    }

    // Documento de identidad (CI): obligatorio, máx 30 caracteres
    if (!formData.documentId.trim()) {
      errors.documentId = "El documento de identidad (CI) es obligatorio.";
    } else if (formData.documentId.trim().length > 30) {
      errors.documentId = "El documento de identidad no puede exceder 30 caracteres.";
    }

    // Correo electrónico: formato válido, máx 150 caracteres
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "El correo electrónico es obligatorio.";
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = "El formato del correo electrónico no es válido.";
    } else if (formData.email.trim().length > 150) {
      errors.email = "El correo electrónico no puede exceder 150 caracteres.";
    }

    // Teléfono: opcional, formato +?[0-9]{7,15}
    const phoneRegex = /^\+?[0-9]{7,15}$/;
    if (formData.phone.trim() && !phoneRegex.test(formData.phone.trim())) {
      errors.phone =
        "El teléfono debe contener entre 7 y 15 dígitos numéricos (ej: 71234567 o +59171234567).";
    }

    // Tipo de reclamo: catálogo permitido
    if (!formData.claimType) {
      errors.claimType = "El tipo de reclamo es obligatorio.";
    }

    // Descripción: 20 a 2000 caracteres (regla estricta del backend)
    if (!formData.description.trim()) {
      errors.description = "La descripción es obligatoria.";
    } else if (
      formData.description.trim().length < 20 ||
      formData.description.trim().length > 2000
    ) {
      errors.description = "La descripción debe tener entre 20 y 2000 caracteres.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (generalError) setGeneralError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await registerClaim({
        fullName: formData.fullName.trim(),
        documentId: formData.documentId.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        claimType: formData.claimType,
        description: formData.description.trim(),
      });

      onSuccess(response, formData.email.trim());
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          const mappedErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(err.validationErrors)) {
            const normalizedKey = key.charAt(0).toLowerCase() + key.slice(1);
            mappedErrors[normalizedKey] = messages[0];
          }
          setFieldErrors(mappedErrors);
        }
        setGeneralError(err.message || "Por favor revise los campos indicados.");
      } else {
        setGeneralError(
          "Ocurrió un error al contactar al servidor. Verifique su conexión."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Alerta de Error General */}
      {generalError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <p className="font-semibold">No se pudo procesar la solicitud</p>
            <p className="text-rose-700 mt-0.5">{generalError}</p>
          </div>
        </div>
      )}

      {/* Formulario */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        {/* Nombre Completo */}
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Nombre Completo <span className="text-rose-500">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Ej: Roberto Gómez Bolaños"
            maxLength={100}
            disabled={isLoading}
            aria-required="true"
            aria-invalid={!!fieldErrors.fullName}
            aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-hidden focus:ring-2 ${
              fieldErrors.fullName
                ? "border-rose-300 bg-rose-50/40 focus:ring-rose-500 focus:border-rose-500"
                : "border-slate-300 bg-white focus:ring-emerald-600 focus:border-emerald-600"
            }`}
          />
          {fieldErrors.fullName && (
            <p
              id="fullName-error"
              role="alert"
              className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        {/* Fila 2: Documento CI y Correo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="documentId"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Documento de Identidad (CI) <span className="text-rose-500">*</span>
            </label>
            <input
              id="documentId"
              name="documentId"
              type="text"
              value={formData.documentId}
              onChange={handleChange}
              placeholder="Ej: 1234567 LP"
              maxLength={30}
              disabled={isLoading}
              aria-required="true"
              aria-invalid={!!fieldErrors.documentId}
              aria-describedby={fieldErrors.documentId ? "documentId-error" : undefined}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-hidden focus:ring-2 ${
                fieldErrors.documentId
                  ? "border-rose-300 bg-rose-50/40 focus:ring-rose-500 focus:border-rose-500"
                  : "border-slate-300 bg-white focus:ring-emerald-600 focus:border-emerald-600"
              }`}
            />
            {fieldErrors.documentId && (
              <p
                id="documentId-error"
                role="alert"
                className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {fieldErrors.documentId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Correo Electrónico <span className="text-rose-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="nombre@ejemplo.com"
              maxLength={150}
              disabled={isLoading}
              aria-required="true"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-hidden focus:ring-2 ${
                fieldErrors.email
                  ? "border-rose-300 bg-rose-50/40 focus:ring-rose-500 focus:border-rose-500"
                  : "border-slate-300 bg-white focus:ring-emerald-600 focus:border-emerald-600"
              }`}
            />
            {fieldErrors.email && (
              <p
                id="email-error"
                role="alert"
                className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        {/* Fila 3: Tipo de Reclamo y Teléfono */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="claimType"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Tipo de Reclamo <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <select
                id="claimType"
                name="claimType"
                value={formData.claimType}
                onChange={handleChange}
                disabled={isLoading}
                aria-required="true"
                aria-invalid={!!fieldErrors.claimType}
                aria-describedby={fieldErrors.claimType ? "claimType-error" : undefined}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 cursor-pointer"
              >
                <option value="Atencion">Atención al Cliente</option>
                <option value="Cobros">Cobros y Facturación</option>
                <option value="Producto">Productos y Servicios Financieros</option>
                <option value="Otro">Otro Asunto</option>
              </select>
            </div>
            {fieldErrors.claimType && (
              <p
                id="claimType-error"
                role="alert"
                className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {fieldErrors.claimType}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Teléfono de Contacto{" "}
              <span className="text-xs text-slate-400 font-normal">(Opcional)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Ej: 71234567 o +59171234567"
                maxLength={20}
                disabled={isLoading}
                aria-invalid={!!fieldErrors.phone}
                aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-hidden focus:ring-2 ${
                  fieldErrors.phone
                    ? "border-rose-300 bg-rose-50/40 focus:ring-rose-500 focus:border-rose-500"
                    : "border-slate-300 bg-white focus:ring-emerald-600 focus:border-emerald-600"
                }`}
              />
            </div>
            {fieldErrors.phone && (
              <p
                id="phone-error"
                role="alert"
                className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        {/* Descripción */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-800"
            >
              Descripción Detallada <span className="text-rose-500">*</span>
            </label>
            <span
              className={`text-xs ${
                formData.description.length > 2000
                  ? "text-rose-600 font-bold"
                  : formData.description.length < 20 && formData.description.length > 0
                    ? "text-amber-600 font-medium"
                    : "text-slate-400"
              }`}
            >
              {formData.description.length}/2000 (mín. 20 car.)
            </span>
          </div>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describa de manera clara y precisa los antecedentes del reclamo, fechas y sucursales o canales involucrados (entre 20 y 2000 caracteres)..."
            maxLength={2000}
            disabled={isLoading}
            aria-required="true"
            aria-invalid={!!fieldErrors.description}
            aria-describedby={fieldErrors.description ? "description-error" : undefined}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm transition-colors focus:outline-hidden focus:ring-2 resize-y ${
              fieldErrors.description
                ? "border-rose-300 bg-rose-50/40 focus:ring-rose-500 focus:border-rose-500"
                : "border-slate-300 bg-white focus:ring-emerald-600 focus:border-emerald-600"
            }`}
          />
          {fieldErrors.description && (
            <p
              id="description-error"
              role="alert"
              className="text-xs text-rose-600 font-medium mt-1.5 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {fieldErrors.description}
            </p>
          )}
        </div>

        {/* Botón de envío y nota de privacidad */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Los datos ingresados son utilizados exclusivamente para la gestión y
              resolución formal de su reclamo institucional.
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registrando Reclamo...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Enviar Reclamo Formal</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

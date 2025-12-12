'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronRight } from 'lucide-react';
import SubcategoryAutocomplete from './SubcategoryAutocomplete';
import { ServiceSuggestion } from '@/lib/service-suggestions';

interface Service {
  id: number;
  name: string;
  category: string;
}

interface QuestionnaireProps {
  availableServices: Service[];
  onSubmit: (data: { serviceId: number; variations: any[] }) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export default function ServiceQuestionnaire({ availableServices, onSubmit, onCancel, isSubmitting }: QuestionnaireProps) {
  const [step, setStep] = useState(1);
  const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
  const [variations, setVariations] = useState([
    { name: '', price: '', minHours: 1 }
  ]);

  const selectedService = availableServices.find(s => s.id === selectedServiceId);

  // Reset variations when service changes
  useEffect(() => {
    setVariations([{ name: '', price: '', minHours: 1 }]);
  }, [selectedServiceId]);

  const handleAddVariation = () => {
    setVariations([...variations, { name: '', price: '', minHours: 1 }]);
  };

  const handleRemoveVariation = (index: number) => {
    if (variations.length > 1) {
      setVariations(variations.filter((_, i) => i !== index));
    }
  };

  const updateVariation = (index: number, field: string, value: any, suggestion?: ServiceSuggestion) => {
    const newVars = [...variations];
    newVars[index] = { ...newVars[index], [field]: value };

    // Auto-fill defaults if a suggestion was selected
    if (suggestion) {
      if (suggestion.defaultPrice) newVars[index].price = suggestion.defaultPrice.toString();
      if (suggestion.defaultMinHours) newVars[index].minHours = suggestion.defaultMinHours;
    }
    setVariations(newVars);
  };

  const handleFinalSubmit = () => {
    // Validate
    if (selectedServiceId === 0) return;

    // Ensure all variations have a name and a POSITIVE price
    const validVariations = variations.filter(v =>
      v.name.trim() !== '' &&
      v.price !== '' &&
      Number(v.price) > 0
    );

    if (validVariations.length === 0) {
      alert("Please add at least one valid service variation with a price greater than 0.");
      return;
    }

    onSubmit({
      serviceId: selectedServiceId,
      variations: validVariations
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 animate-fade-in shadow-sm">

      {/* Progress Steps */}
      <div className="flex items-center gap-4 mb-8 text-sm">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-brand-primary font-bold' : 'text-gray-400'}`}>
          <span className={`w-6 h-6 rounded-full border flex items-center justify-center ${step >= 1 ? 'border-brand-primary bg-brand-primary/10' : 'border-gray-300'}`}>1</span>
          Category
        </div>
        <div className="w-8 h-[1px] bg-gray-200"></div>
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-brand-primary font-bold' : 'text-gray-400'}`}>
          <span className={`w-6 h-6 rounded-full border flex items-center justify-center ${step >= 2 ? 'border-brand-primary bg-brand-primary/10' : 'border-gray-300'}`}>2</span>
          Variations
        </div>
      </div>

      {/* Step 1: Select Service Type */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-gray-900 text-lg font-semibold mb-2">What type of service do you provide?</label>
            <p className="text-gray-500 text-sm mb-4">Select the main category that best describes your work.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {availableServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`
                            p-4 rounded-lg border text-left transition-all
                            ${selectedServiceId === service.id
                      ? 'bg-brand-primary/5 border-brand-primary ring-1 ring-brand-primary/20'
                      : 'bg-gray-50 border-gray-100 hover:border-brand-primary/30 hover:bg-white'
                    }
                        `}
                >
                  <div className={`font-semibold ${selectedServiceId === service.id ? 'text-brand-primary' : 'text-gray-700'}`}>
                    {service.name}
                  </div>
                  <div className="text-xs text-gray-500">{service.category}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button onClick={onCancel} className="px-6 py-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
              Cancel
            </button>
            <button
              onClick={() => setStep(2)}
              disabled={selectedServiceId === 0}
              className="bg-brand-primary hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg shadow-brand-primary/20"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Define Variations */}
      {step === 2 && selectedService && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">Define {selectedService.name} Options</h3>
            <p className="text-gray-500 text-sm">Add different types or packages for this service (search for standard options or type your own).</p>
          </div>

          <div className="space-y-3">
            {variations.map((variation, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row gap-3 items-start bg-gray-50 p-4 rounded-lg border border-gray-200 animate-slide-up relative">
                <div className="flex-1 w-full relative z-10">
                  <label className="text-xs text-gray-500 mb-1 block">Subcategory Name</label>
                  <SubcategoryAutocomplete
                    serviceName={selectedService.name}
                    value={variation.name}
                    onChange={(val, suggestion) => updateVariation(idx, 'name', val, suggestion)}
                    placeholder={`e.g. ${selectedService.name} - Basic`}
                  />
                </div>
                <div className="w-full sm:w-32">
                  <label className="text-xs text-gray-500 mb-1 block">Price (৳)</label>
                  <input
                    type="number"
                    value={variation.price}
                    onChange={(e) => updateVariation(idx, 'price', e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none"
                  />
                </div>
                <div className="w-full sm:w-24">
                  <label className="text-xs text-gray-500 mb-1 block">Min Hrs</label>
                  <input
                    type="number"
                    value={variation.minHours}
                    onChange={(e) => updateVariation(idx, 'minHours', parseInt(e.target.value) || 1)}
                    min={1}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none"
                  />
                </div>
                {variations.length > 1 && (
                  <button
                    onClick={() => handleRemoveVariation(idx)}
                    className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={handleAddVariation}
            className="w-full py-3 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:text-brand-primary hover:border-brand-primary hover:bg-brand-primary/5 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Another Variation
          </button>

          <div className="flex justify-between items-center pt-6 border-t border-gray-100">
            <button
              onClick={() => setStep(1)}
              className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
            >
              Back to Category
            </button>
            <button
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="bg-brand-primary hover:bg-brand-primary/90 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-brand-primary/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>Processing...</>
              ) : (
                <>Save All Services</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

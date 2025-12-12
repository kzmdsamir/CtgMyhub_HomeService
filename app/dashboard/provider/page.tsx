'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import LocationSelector from '@/components/shared/LocationSelector';
import { Location } from '@/lib/chittagong-locations';
import { useToast } from '@/components/ui/Toast';
import ServiceQuestionnaire from '@/components/dashboard/ServiceQuestionnaire';

const providerProfileSchema = z.object({
  description: z.string().max(1000).optional().or(z.literal('')),
  address: z.string().max(500).optional().or(z.literal('')),
});

export default function ProviderDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [provider, setProvider] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [submittingService, setSubmittingService] = useState(false);
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const { showToast } = useToast();

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfileForm,
  } = useForm({
    resolver: zodResolver(providerProfileSchema),
    defaultValues: {
      description: '',
      address: '',
    },
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    if (status === 'authenticated' && (session?.user as any)?.role !== 'provider') {
      router.push('/dashboard');
      return;
    }

    if (status === 'authenticated') {
      fetchProviderData();
      fetchAvailableServices();
    }
  }, [status, router, session]);

  const handleDeleteService = async (providerServiceId: number) => {
    if (!confirm('Are you sure you want to remove this service?')) {
      return;
    }

    try {
      const response = await fetch(`/api/providers/me/services/${providerServiceId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        showToast('Failed to delete service', 'error');
        return;
      }

      setServices(services.filter(s => s.id !== providerServiceId));
      showToast('Service removed successfully!', 'success');
    } catch (error) {
      console.error('Error deleting service:', error);
      showToast('Failed to delete service. Please try again.', 'error');
    }
  };

  const fetchProviderData = async () => {
    try {
      const response = await fetch('/api/providers/me');
      if (response.ok) {
        const data = await response.json();
        setProvider(data.provider);
        setServices(data.services || []);
        resetProfileForm({
          description: data.provider.description || '',
          address: data.provider.address || '',
        });
      } else {
        const defaultProvider = { description: '', address: '' };
        setProvider(defaultProvider);
        resetProfileForm(defaultProvider);
      }
    } catch (error) {
      console.error('Error fetching provider data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableServices = async () => {
    try {
      const response = await fetch('/api/services');
      if (response.ok) {
        const data = await response.json();
        setAvailableServices(data.services || []);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please select a valid image file', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be less than 5MB', 'error');
      return;
    }

    setUploadingPicture(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/providers/me/profile-picture', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Failed to upload');
      const result = await response.json();
      setProvider({ ...provider, profilePicture: result.profilePicture });
      showToast('Profile picture uploaded!', 'success');
    } catch (error) {
      showToast('Upload failed', 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Remove profile picture?')) return;
    setUploadingPicture(true);
    try {
      const response = await fetch('/api/providers/me/profile-picture', { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
      setProvider({ ...provider, profilePicture: null });
      showToast('Picture removed', 'success');
    } catch (error) {
      showToast('delete failed', 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    if (file.size > 5 * 1024 * 1024) return;

    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/providers/me/cover-image', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Failed to upload');
      const result = await response.json();
      setProvider({ ...provider, coverImage: result.coverImage });
      showToast('Cover image uploaded!', 'success');
    } catch (error) {
      showToast('Upload failed', 'error');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleDeleteCoverImage = async () => {
    if (!confirm('Remove cover image?')) return;
    setUploadingCover(true);
    try {
      const response = await fetch('/api/providers/me/cover-image', { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete');
      setProvider({ ...provider, coverImage: null });
      showToast('Cover removed', 'success');
    } catch (error) {
      showToast('delete failed', 'error');
    } finally {
      setUploadingCover(false);
    }
  };

  const onProfileSubmit = async (data: z.infer<typeof providerProfileSchema>) => {
    setSubmittingProfile(true);
    try {
      if (!selectedLocation && !provider?.address) {
        showToast('Please select your area', 'error');
        setSubmittingProfile(false);
        return;
      }

      const profileData = {
        description: data.description,
        lat: selectedLocation?.lat || provider.lat,
        lng: selectedLocation?.lng || provider.lng,
        division: 'Chittagong',
        district: 'Chittagong',
        address: selectedLocation ? `${selectedLocation.area}, ${data.address || ''}` : data.address,
      };

      const response = await fetch('/api/providers/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) throw new Error('Failed to update');
      const result = await response.json();
      setProvider(result.provider);
      showToast('Profile updated!', 'success');
    } catch (error) {
      showToast('Update failed', 'error');
    } finally {
      setSubmittingProfile(false);
    }
  };

  // Questionnaire Submit Handler
  const handleQuestionnaireSubmit = async ({ serviceId, variations }: { serviceId: number; variations: any[] }) => {
    setSubmittingService(true);
    try {
      let successCount = 0;

      // Sequentially add variations
      for (const v of variations) {
        const payload = {
          serviceId,
          pricePerHour: Number(v.price),
          minHours: Number(v.minHours),
          description: v.name // Storing Subcategory Name in Description
        };

        const response = await fetch('/api/providers/me/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          successCount++;
        } else {
          const error = await response.json();
          showToast(`Failed to add ${v.name}: ${error.error || 'Unknown error'}`, 'error');
        }
      }

      if (successCount > 0) {
        showToast(`${successCount} service variations added!`, 'success');
        setShowServiceForm(false);
        // Refresh
        const refreshResponse = await fetch('/api/providers/me/services');
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          setServices(refreshData.services || []);
        }
      }

    } catch (error) {
      console.error(error);
      showToast('Something went wrong', 'error');
    } finally {
      setSubmittingService(false);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Provider Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Left Col: Profile */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Profile Settings</h2>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">

            {/* Profile Pic */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 relative">
                {provider?.profilePicture ? (
                  <Image src={provider.profilePicture} alt="Profile" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl font-bold text-gray-500">
                    {session?.user?.name?.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <div className="flex gap-2">
                  <label className="text-xs bg-brand-primary px-3 py-1 rounded cursor-pointer hover:bg-brand-primary/80 transition-colors text-white font-medium">
                    Upload
                    <input type="file" className="hidden" onChange={handleProfilePictureUpload} accept="image/*" />
                  </label>
                  {provider?.profilePicture && (
                    <button type="button" onClick={handleDeleteProfilePicture} className="text-xs bg-red-50 text-red-500 px-3 py-1 rounded hover:bg-red-100 font-medium">
                      Remove
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Max 5MB</p>
              </div>
            </div>

            {/* Cover Image */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Cover Image</label>
              <div className="h-32 rounded-xl bg-gray-50 border border-dashed border-gray-300 relative overflow-hidden group">
                {provider?.coverImage ? (
                  <>
                    <Image src={provider.coverImage} alt="Cover" fill className="object-cover" />
                    <button type="button" onClick={handleDeleteCoverImage} className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
                    <span className="text-xs text-gray-400">Click to upload cover</span>
                    <input type="file" className="hidden" onChange={handleCoverImageUpload} accept="image/*" />
                  </label>
                )}
              </div>
            </div>

            <div className="text-gray-900">
              <LocationSelector selectedArea={provider?.address?.split(',')[0]} onLocationChange={setSelectedLocation} />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Description</label>
              <textarea {...registerProfile('description')} rows={3} className="input w-full bg-white text-gray-900 border-gray-300" placeholder="Describe your experience..." />
            </div>

            <button type="submit" disabled={submittingProfile} className="btn-primary w-full py-3 shadow-lg shadow-brand-primary/20">
              {submittingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Right Col: Services */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">My Services</h2>
              <button
                onClick={() => setShowServiceForm(!showServiceForm)}
                className="text-sm bg-brand-primary/10 text-brand-primary px-4 py-2 rounded-lg font-semibold hover:bg-brand-primary/20 transition-colors"
              >
                {showServiceForm ? 'Cancel' : '+ Add Service'}
              </button>
            </div>

            {/* Service Form / Questionnaire */}
            {showServiceForm ? (
              <ServiceQuestionnaire
                availableServices={availableServices}
                onSubmit={handleQuestionnaireSubmit}
                onCancel={() => setShowServiceForm(false)}
                isSubmitting={submittingService}
              />
            ) : (
              <div className="space-y-3">
                {services.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 border border-dashed border-gray-200 rounded-xl">
                    No services added yet. Click "Add Service" to start.
                  </div>
                ) : (
                  services.map((service) => (
                    <div key={service.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex justify-between items-center group hover:border-brand-primary/30 transition-colors">
                      <div>
                        <div className="font-bold text-gray-900">{service.serviceName}</div>
                        <div className="text-sm text-gray-500">৳{service.pricePerHour}/hr • Min {service.minHours}hr</div>
                      </div>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

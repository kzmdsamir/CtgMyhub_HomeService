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

const providerProfileSchema = z.object({
  description: z.string().max(1000).optional().or(z.literal('')),
  address: z.string().max(500).optional().or(z.literal('')),
});

const serviceSchema = z.object({
  serviceId: z.number().int().positive('Please select a service'),
  pricePerHour: z.number().positive('Price must be greater than 0'),
  description: z.string().max(500).optional().or(z.literal('')),
  minHours: z.number().int().positive().min(1, 'Minimum hours must be at least 1').default(1),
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
  const [serviceError, setServiceError] = useState<string | null>(null);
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

  const {
    register: registerService,
    handleSubmit: handleServiceSubmit,
    reset: resetServiceForm,
    formState: { errors: serviceErrors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      serviceId: 0,
      pricePerHour: 0,
      description: '',
      minHours: 1,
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

      // Remove from local state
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
        // Update form with fetched data
        resetProfileForm({
          description: data.provider.description || '',
          address: data.provider.address || '',
        });

        // Location will be set via selectedArea prop in LocationSelector
      } else {
        // Provider profile doesn't exist yet, set defaults
        const defaultProvider = {
          description: '',
          address: '',
        };
        setProvider(defaultProvider);
        resetProfileForm(defaultProvider);
      }
    } catch (error) {
      console.error('Error fetching provider data:', error);
      const defaultProvider = {
        description: '',
        address: '',
      };
      setProvider(defaultProvider);
      resetProfileForm(defaultProvider);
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

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please select a valid image file (JPEG, PNG, or WebP)', 'error');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be less than 5MB', 'error');
      return;
    }

    setUploadingPicture(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/providers/me/profile-picture', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        showToast(errorData.error || 'Failed to upload profile picture', 'error');
        return;
      }

      const result = await response.json();
      setProvider({ ...provider, profilePicture: result.profilePicture });
      showToast('Profile picture uploaded successfully!', 'success');
    } catch (error: any) {
      console.error('Error uploading profile picture:', error);
      showToast('Failed to upload profile picture. Please try again.', 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Are you sure you want to remove your profile picture?')) {
      return;
    }

    setUploadingPicture(true);
    try {
      const response = await fetch('/api/providers/me/profile-picture', {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        showToast(errorData.error || 'Failed to delete profile picture', 'error');
        return;
      }

      setProvider({ ...provider, profilePicture: null });
      showToast('Profile picture removed successfully!', 'success');
    } catch (error: any) {
      console.error('Error deleting profile picture:', error);
      showToast('Failed to delete profile picture. Please try again.', 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please select a valid image file (JPEG, PNG, or WebP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be less than 5MB', 'error');
      return;
    }

    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/providers/me/cover-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        showToast(errorData.error || 'Failed to upload cover image', 'error');
        return;
      }

      const result = await response.json();
      setProvider({ ...provider, coverImage: result.coverImage });
      showToast('Cover image uploaded successfully!', 'success');
    } catch (error: any) {
      console.error('Error uploading cover image:', error);
      showToast('Failed to upload cover image. Please try again.', 'error');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleDeleteCoverImage = async () => {
    if (!confirm('Are you sure you want to remove your cover image?')) {
      return;
    }

    setUploadingCover(true);
    try {
      const response = await fetch('/api/providers/me/cover-image', {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        showToast(errorData.error || 'Failed to delete cover image', 'error');
        return;
      }

      setProvider({ ...provider, coverImage: null });
      showToast('Cover image removed successfully!', 'success');
    } catch (error: any) {
      console.error('Error deleting cover image:', error);
      showToast('Failed to delete cover image. Please try again.', 'error');
    } finally {
      setUploadingCover(false);
    }
  };


  const onProfileSubmit = async (data: z.infer<typeof providerProfileSchema>) => {
    setSubmittingProfile(true);
    try {
      if (!selectedLocation) {
        showToast('অনুগ্রহ করে আপনার এলাকা নির্বাচন করুন', 'error');
        setSubmittingProfile(false);
        return;
      }

      const profileData = {
        description: data.description,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        division: 'Chittagong',
        district: 'Chittagong',
        // Always include area name, append detailed address if provided
        address: data.address?.trim()
          ? `${selectedLocation.area}, ${data.address.trim()}`
          : selectedLocation.area,
      };

      const response = await fetch('/api/providers/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        showToast(errorData.error || 'Failed to update profile', 'error');
        return;
      }

      const result = await response.json();
      setProvider(result.provider);
      showToast('Profile updated successfully!', 'success');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile. Please try again.', 'error');
    } finally {
      setSubmittingProfile(false);
    }
  };

  const onServiceSubmit = async (data: z.infer<typeof serviceSchema>) => {
    setSubmittingService(true);
    setServiceError(null);

    try {
      console.log('Submitting service data:', data);

      // Validate data
      if (!data.serviceId || data.serviceId <= 0 || isNaN(data.serviceId)) {
        setServiceError('Please select a service');
        setSubmittingService(false);
        return;
      }

      if (!data.pricePerHour || data.pricePerHour <= 0 || isNaN(data.pricePerHour)) {
        setServiceError('Please enter a valid price per hour');
        setSubmittingService(false);
        return;
      }

      const payload = {
        serviceId: Number(data.serviceId),
        pricePerHour: Number(data.pricePerHour),
        description: data.description || null,
        minHours: Number(data.minHours) || 1,
      };

      console.log('Sending payload:', payload);

      const response = await fetch('/api/providers/me/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();
      console.log('Response status:', response.status);
      console.log('Response data:', responseData);

      if (!response.ok) {
        const errorMsg = responseData.error || responseData.message || 'Failed to add service';
        setServiceError(errorMsg);
        console.error('Service submission error:', errorMsg, responseData);
        setSubmittingService(false);
        return;
      }

      // Success - add service to list and refresh
      const newService = responseData.service;
      setServices([...services, newService]);
      setShowServiceForm(false);
      resetServiceForm();
      setServiceError(null);

      // Refresh services list to ensure consistency
      const refreshResponse = await fetch('/api/providers/me/services');
      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        setServices(refreshData.services || []);
      }

      showToast('Service added successfully!', 'success');
    } catch (error: any) {
      console.error('Error adding service:', error);
      setServiceError(error.message || 'Failed to add service. Please try again.');
      showToast(error.message || 'Failed to add service', 'error');
    } finally {
      setSubmittingService(false);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="text-text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 md:py-8">
      <h1 className="text-2xl md:text-4xl font-bold text-text-white mb-4 md:mb-8">Provider Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
        {/* Profile Section */}
        <div className="card">
          <h2 className="text-xl md:text-2xl font-bold text-text-white mb-4">Profile Settings</h2>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label className="block text-text-white mb-2 font-medium">
                Description
              </label>
              <textarea
                {...registerProfile('description')}
                rows={4}
                className="input"
                placeholder="Tell customers about your services..."
              />
            </div>

            {/* Cover Image Upload */}
            <div>
              <label className="block text-text-white mb-2 font-medium">
                Cover Image
              </label>
              <div className="space-y-3">
                {/* Preview */}
                <div className="w-full h-32 md:h-48 rounded-lg bg-card-dark border-2 border-dashed border-divider-gray overflow-hidden relative">
                  {provider?.coverImage ? (
                    <Image
                      src={provider.coverImage}
                      alt="Cover"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-text-white opacity-40">
                      <span>No cover image</span>
                    </div>
                  )}
                </div>

                {/* Upload/Delete Buttons */}
                <div className="flex gap-3">
                  {provider?.coverImage ? (
                    <button
                      type="button"
                      onClick={handleDeleteCoverImage}
                      disabled={uploadingCover}
                      className="btn-secondary text-sm"
                    >
                      {uploadingCover ? 'Removing...' : 'Remove Cover'}
                    </button>
                  ) : (
                    <label className="btn-primary text-sm cursor-pointer inline-block">
                      {uploadingCover ? 'Uploading...' : 'Upload Cover'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleCoverImageUpload}
                        disabled={uploadingCover}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <p className="text-xs text-text-white opacity-50">
                  Recommended size: 1200x400px. Max 5MB.
                </p>
              </div>
            </div>

            {/* Profile Picture Upload */}
            <div>
              <label className="block text-text-white mb-2 font-medium">
                Profile Picture
              </label>
              <div className="flex items-center gap-4">
                {/* Preview or Default Avatar */}
                <div className="flex-shrink-0">
                  {provider?.profilePicture ? (
                    <Image
                      src={provider.profilePicture}
                      alt="Profile"
                      width={80}
                      height={80}
                      className="rounded-full object-cover border-2 border-gold-accent"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center border-2 border-gold-accent">
                      <span className="text-3xl font-bold text-white">
                        {session?.user?.name?.charAt(0).toUpperCase() || 'P'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Upload/Delete Buttons */}
                <div className="flex-1 space-y-2">
                  {provider?.profilePicture ? (
                    <button
                      type="button"
                      onClick={handleDeleteProfilePicture}
                      disabled={uploadingPicture}
                      className="btn-secondary text-sm"
                    >
                      {uploadingPicture ? 'Removing...' : 'Remove Picture'}
                    </button>
                  ) : (
                    <div>
                      <label className="btn-primary text-sm cursor-pointer inline-block">
                        {uploadingPicture ? 'Uploading...' : 'Upload Picture'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProfilePictureUpload}
                          disabled={uploadingPicture}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-text-white opacity-50 mt-2">
                        Max 5MB. Accepted: JPEG, PNG, WebP
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <LocationSelector
              onLocationChange={setSelectedLocation}
              selectedArea={provider?.address}
            />

            <div>
              <label className="block text-text-white mb-2 font-medium">
                Detailed Address (Optional)
              </label>
              <input
                {...registerProfile('address')}
                type="text"
                className="input"
                placeholder="Street, area, or additional details"
              />
            </div>

            <button
              type="submit"
              className="btn-primary w-full flex justify-center items-center gap-2"
              disabled={submittingProfile}
            >
              {submittingProfile ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </>
              ) : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Services Section */}
        <div className="card">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-text-white">My Services</h2>
            <button
              type="button"
              onClick={() => {
                setShowServiceForm(!showServiceForm);
                setServiceError(null);
                if (showServiceForm) {
                  resetServiceForm();
                }
              }}
              className="btn-secondary text-sm w-full sm:w-auto"
            >
              {showServiceForm ? 'Cancel' : 'Add Service'}
            </button>
          </div>

          {showServiceForm && (
            <form onSubmit={handleServiceSubmit(onServiceSubmit)} className="space-y-4 mb-6 p-4 bg-card-dark rounded-lg border border-divider-gray">
              {serviceError && (
                <div className="bg-error-red/20 border border-error-red text-error-red px-4 py-3 rounded">
                  {serviceError}
                </div>
              )}

              <div>
                <label className="block text-text-white mb-2 font-medium">
                  Service *
                </label>
                <select
                  {...registerService('serviceId', {
                    valueAsNumber: true,
                    validate: (value) => value > 0 || 'Please select a service'
                  })}
                  className="input"
                  required
                >
                  <option value="0">Select a service...</option>
                  {availableServices
                    .filter(service => !services.some(s => s.serviceId === service.id))
                    .map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                </select>
                {serviceErrors.serviceId && (
                  <p className="text-error-red text-sm mt-1">{serviceErrors.serviceId.message}</p>
                )}
              </div>

              <div>
                <label className="block text-text-white mb-2 font-medium">
                  Price per Hour (৳) *
                </label>
                <input
                  {...registerService('pricePerHour', {
                    valueAsNumber: true,
                    validate: (value) => value > 0 || 'Price must be greater than 0'
                  })}
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input"
                  required
                  placeholder="0.00"
                />
                {serviceErrors.pricePerHour && (
                  <p className="text-error-red text-sm mt-1">{serviceErrors.pricePerHour.message}</p>
                )}
              </div>

              <div>
                <label className="block text-text-white mb-2 font-medium">
                  Minimum Hours *
                </label>
                <input
                  {...registerService('minHours', {
                    valueAsNumber: true,
                    validate: (value) => value >= 1 || 'Minimum hours must be at least 1'
                  })}
                  type="number"
                  min={1}
                  className="input"
                  required
                  defaultValue={1}
                />
                {serviceErrors.minHours && (
                  <p className="text-error-red text-sm mt-1">{serviceErrors.minHours.message}</p>
                )}
              </div>

              <div>
                <label className="block text-text-white mb-2 font-medium">
                  Description (Optional)
                </label>
                <textarea
                  {...registerService('description')}
                  rows={3}
                  className="input"
                  placeholder="Describe this service..."
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={submittingService}
              >
                {submittingService ? 'Adding Service...' : 'Add Service'}
              </button>
            </form>
          )}

          {services.length === 0 ? (
            <p className="text-text-white opacity-75">No services added yet.</p>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {services.map((service) => (
                <div key={service.id} className="p-3 md:p-4 bg-card-dark rounded-lg border border-divider-gray">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-white">{service.serviceName}</h3>
                      <p className="text-sm text-text-white opacity-75 mt-1">
                        ৳{service.pricePerHour}/hour
                      </p>
                      {service.description && (
                        <p className="text-sm text-text-white opacity-60 mt-1">
                          {service.description}
                        </p>
                      )}
                      <p className="text-xs text-text-white opacity-50 mt-1">
                        Min: {service.minHours} hour{service.minHours !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="btn-secondary text-sm w-full sm:w-auto"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


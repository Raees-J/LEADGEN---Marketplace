import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { leadsApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface LeadForm {
  // Required Information
  customerName: string;
  phoneNumber: string;
  dealershipName: string;
  
  // Additional Information (Higher completeness = Higher price)
  email?: string;
  idNumber?: string;
  monthlyIncome?: number;
  totalDebtAmount?: number;
  
  // Employment Information
  employmentStatus?: 'EMPLOYED' | 'SELF_EMPLOYED' | 'UNEMPLOYED' | 'RETIRED';
  employerName?: string;
  workPhoneNumber?: string;
  
  // Personal Information
  dateOfBirth?: string;
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
  dependents?: number;
  
  // Address Information
  homeAddress?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  
  // Financial Information
  bankName?: string;
  accountType?: 'CURRENT' | 'SAVINGS' | 'CHEQUE';
  creditScore?: number;
  existingLoans?: boolean;
  
  // Vehicle Information (if applicable)
  vehicleInterest?: boolean;
  vehicleType?: string;
  vehicleBudget?: number;
  tradeInVehicle?: boolean;
  
  // Consent and Verification
  consentGiven: boolean;
  dataAccuracyConfirmed: boolean;
  
  // Additional Notes
  additionalInfo?: string;
}

export default function SubmitLead() {
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<LeadForm>();

  const vehicleInterest = watch('vehicleInterest');
  const employmentStatus = watch('employmentStatus');

  const submitLeadMutation = useMutation(leadsApi.submit, {
    onSuccess: () => {
      toast.success('Lead submitted successfully!');
      reset();
      setCurrentStep(1);
      queryClient.invalidateQueries('my-leads');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to submit lead');
    },
  });

  const onSubmit = (data: LeadForm) => {
    if (!data.consentGiven) {
      toast.error('Customer consent is required to submit lead');
      return;
    }
    if (!data.dataAccuracyConfirmed) {
      toast.error('Please confirm data accuracy before submitting');
      return;
    }
    submitLeadMutation.mutate(data);
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Submit New Lead</h1>
        <p className="text-gray-600">Fill in the customer details to submit a new lead.</p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {step}
              </div>
              <div className={`ml-2 text-sm font-medium ${
                step <= currentStep ? 'text-primary-600' : 'text-gray-500'
              }`}>
                {step === 1 && 'Basic Info'}
                {step === 2 && 'Personal Details'}
                {step === 3 && 'Financial Info'}
                {step === 4 && 'Review & Submit'}
              </div>
              {step < 4 && (
                <div className={`ml-4 w-16 h-0.5 ${
                  step < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Step 1: Required Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Required Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Customer Name *
                    </label>
                    <input
                      {...register('customerName', { required: 'Customer name is required' })}
                      className="input mt-1"
                      placeholder="John Doe"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-sm text-red-600">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number *
                    </label>
                    <input
                      {...register('phoneNumber', { 
                        required: 'Phone number is required',
                        pattern: {
                          value: /^\+27[0-9]{9}$/,
                          message: 'Phone number must be in format +27xxxxxxxxx'
                        }
                      })}
                      className="input mt-1"
                      placeholder="+27812345678"
                    />
                    {errors.phoneNumber && (
                      <p className="mt-1 text-sm text-red-600">{errors.phoneNumber.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Dealership Name *
                    </label>
                    <input
                      {...register('dealershipName', { required: 'Dealership name is required' })}
                      className="input mt-1"
                      placeholder="ABC Motors"
                    />
                    {errors.dealershipName && (
                      <p className="mt-1 text-sm text-red-600">{errors.dealershipName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <input
                      {...register('email', {
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      type="email"
                      className="input mt-1"
                      placeholder="john@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      ID Number
                    </label>
                    <input
                      {...register('idNumber', {
                        pattern: {
                          value: /^\d{13}$/,
                          message: 'ID number must be 13 digits'
                        }
                      })}
                      className="input mt-1"
                      placeholder="9001015800080"
                    />
                    {errors.idNumber && (
                      <p className="mt-1 text-sm text-red-600">{errors.idNumber.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Personal Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Date of Birth
                    </label>
                    <input
                      {...register('dateOfBirth')}
                      type="date"
                      className="input mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Marital Status
                    </label>
                    <select {...register('maritalStatus')} className="input mt-1">
                      <option value="">Select status</option>
                      <option value="SINGLE">Single</option>
                      <option value="MARRIED">Married</option>
                      <option value="DIVORCED">Divorced</option>
                      <option value="WIDOWED">Widowed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Number of Dependents
                    </label>
                    <input
                      {...register('dependents', {
                        min: { value: 0, message: 'Dependents must be 0 or more' }
                      })}
                      type="number"
                      className="input mt-1"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Employment Status
                    </label>
                    <select {...register('employmentStatus')} className="input mt-1">
                      <option value="">Select status</option>
                      <option value="EMPLOYED">Employed</option>
                      <option value="SELF_EMPLOYED">Self Employed</option>
                      <option value="UNEMPLOYED">Unemployed</option>
                      <option value="RETIRED">Retired</option>
                    </select>
                  </div>

                  {(employmentStatus === 'EMPLOYED' || employmentStatus === 'SELF_EMPLOYED') && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Employer Name
                        </label>
                        <input
                          {...register('employerName')}
                          className="input mt-1"
                          placeholder="Company Name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Work Phone Number
                        </label>
                        <input
                          {...register('workPhoneNumber')}
                          className="input mt-1"
                          placeholder="+27112345678"
                        />
                      </div>
                    </>
                  )}

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Home Address
                    </label>
                    <input
                      {...register('homeAddress')}
                      className="input mt-1"
                      placeholder="123 Main Street, Suburb"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      City
                    </label>
                    <input
                      {...register('city')}
                      className="input mt-1"
                      placeholder="Johannesburg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Province
                    </label>
                    <select {...register('province')} className="input mt-1">
                      <option value="">Select province</option>
                      <option value="GP">Gauteng</option>
                      <option value="WC">Western Cape</option>
                      <option value="KZN">KwaZulu-Natal</option>
                      <option value="EC">Eastern Cape</option>
                      <option value="FS">Free State</option>
                      <option value="LP">Limpopo</option>
                      <option value="MP">Mpumalanga</option>
                      <option value="NW">North West</option>
                      <option value="NC">Northern Cape</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Postal Code
                    </label>
                    <input
                      {...register('postalCode')}
                      className="input mt-1"
                      placeholder="2000"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Financial Information */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Monthly Income (R)
                    </label>
                    <input
                      {...register('monthlyIncome', {
                        min: { value: 0, message: 'Income must be positive' }
                      })}
                      type="number"
                      className="input mt-1"
                      placeholder="15000"
                    />
                    {errors.monthlyIncome && (
                      <p className="mt-1 text-sm text-red-600">{errors.monthlyIncome.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Total Debt Amount (R)
                    </label>
                    <input
                      {...register('totalDebtAmount', {
                        min: { value: 0, message: 'Debt amount must be positive' }
                      })}
                      type="number"
                      className="input mt-1"
                      placeholder="50000"
                    />
                    {errors.totalDebtAmount && (
                      <p className="mt-1 text-sm text-red-600">{errors.totalDebtAmount.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Bank Name
                    </label>
                    <select {...register('bankName')} className="input mt-1">
                      <option value="">Select bank</option>
                      <option value="Standard Bank">Standard Bank</option>
                      <option value="FNB">FNB</option>
                      <option value="ABSA">ABSA</option>
                      <option value="Nedbank">Nedbank</option>
                      <option value="Capitec">Capitec</option>
                      <option value="Discovery Bank">Discovery Bank</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Account Type
                    </label>
                    <select {...register('accountType')} className="input mt-1">
                      <option value="">Select type</option>
                      <option value="CURRENT">Current Account</option>
                      <option value="SAVINGS">Savings Account</option>
                      <option value="CHEQUE">Cheque Account</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Credit Score (if known)
                    </label>
                    <input
                      {...register('creditScore', {
                        min: { value: 300, message: 'Credit score must be between 300-850' },
                        max: { value: 850, message: 'Credit score must be between 300-850' }
                      })}
                      type="number"
                      className="input mt-1"
                      placeholder="650"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      {...register('existingLoans')}
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Has existing loans/credit agreements
                    </label>
                  </div>
                </div>
              </div>

              {/* Vehicle Information */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Vehicle Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      {...register('vehicleInterest')}
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Customer is interested in purchasing a vehicle
                    </label>
                  </div>

                  {vehicleInterest && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Vehicle Type
                        </label>
                        <select {...register('vehicleType')} className="input mt-1">
                          <option value="">Select type</option>
                          <option value="Sedan">Sedan</option>
                          <option value="Hatchback">Hatchback</option>
                          <option value="SUV">SUV</option>
                          <option value="Bakkie">Bakkie</option>
                          <option value="Commercial">Commercial</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Budget Range (R)
                        </label>
                        <input
                          {...register('vehicleBudget')}
                          type="number"
                          className="input mt-1"
                          placeholder="200000"
                        />
                      </div>

                      <div className="flex items-center">
                        <input
                          {...register('tradeInVehicle')}
                          type="checkbox"
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 block text-sm text-gray-900">
                          Has vehicle to trade in
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Submit */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Consent & Verification</h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <input
                      {...register('consentGiven', { required: 'Customer consent is required' })}
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Customer has given explicit consent for their information to be shared with potential lenders and financial service providers. 
                      They understand their data will be used for credit assessment and marketing purposes.
                    </label>
                  </div>
                  {errors.consentGiven && (
                    <p className="ml-6 text-sm text-red-600">{errors.consentGiven.message}</p>
                  )}

                  <div className="flex items-start">
                    <input
                      {...register('dataAccuracyConfirmed', { required: 'Data accuracy confirmation is required' })}
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      I confirm that all information provided is accurate and complete to the best of my knowledge. 
                      I understand that providing false information may result in lead rejection.
                    </label>
                  </div>
                  {errors.dataAccuracyConfirmed && (
                    <p className="ml-6 text-sm text-red-600">{errors.dataAccuracyConfirmed.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Additional Notes
                </label>
                <textarea
                  {...register('additionalInfo')}
                  rows={3}
                  className="input mt-1"
                  placeholder="Any additional information about the customer that might be relevant..."
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            <div>
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="btn btn-secondary"
                >
                  Previous
                </button>
              )}
            </div>
            
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => reset()}
                className="btn btn-secondary"
              >
                Clear Form
              </button>
              
              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="btn btn-primary"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitLeadMutation.isLoading}
                  className="btn btn-primary"
                >
                  {submitLeadMutation.isLoading ? 'Submitting...' : 'Submit Lead'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
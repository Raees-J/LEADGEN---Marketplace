import { format } from 'date-fns';

interface DuplicateWarningModalProps {
  isOpen: boolean;
  duplicateDetails: any;
  onCancel: () => void;
  onConfirm: () => void;
  onContactSupport?: () => void;
}

export default function DuplicateWarningModal({
  isOpen,
  duplicateDetails,
  onCancel,
  onConfirm,
  onContactSupport,
}: DuplicateWarningModalProps) {
  if (!isOpen || !duplicateDetails) return null;

  const { duplicateType, existingLead, canSubmit, message, cooldownEndsAt } = duplicateDetails;

  const getIcon = () => {
    if (!canSubmit) {
      return (
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-danger-100">
          <svg className="h-6 w-6 text-danger-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      );
    }
    return (
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-warning-100">
        <svg className="h-6 w-6 text-warning-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
    );
  };

  const getTitle = () => {
    switch (duplicateType) {
      case 'SAME_DEALERSHIP':
        return 'Duplicate Submission Blocked';
      case 'COOLDOWN':
        return 'Cooldown Period Active';
      case 'SIMILAR_PHONE':
        return 'Similar Phone Number Found';
      case 'SIMILAR_NAME':
        return 'Similar Customer Name Found';
      default:
        return 'Potential Duplicate Detected';
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          {getIcon()}
          
          <div className="mt-3 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {getTitle()}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {message}
            </p>

            {existingLead && (
              <div className="bg-gray-50 rounded-lg p-4 text-left mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Existing Lead Details:</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Customer:</span>
                    <span className="font-medium text-gray-900">{existingLead.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phone:</span>
                    <span className="font-medium text-gray-900">{existingLead.phoneNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dealership:</span>
                    <span className="font-medium text-gray-900">{existingLead.dealershipName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-medium text-gray-900">{existingLead.status}</span>
                  </div>
                  {existingLead.createdAt && (
                    <div className="flex justify-between">
                      <span>Submitted:</span>
                      <span className="font-medium text-gray-900">
                        {!isNaN(new Date(existingLead.createdAt).getTime())
                          ? format(new Date(existingLead.createdAt), 'MMM dd, yyyy')
                          : 'N/A'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {cooldownEndsAt && (
              <div className="bg-warning-50 border border-warning-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-warning-800">
                  <span className="font-medium">Cooldown ends:</span>{' '}
                  {!isNaN(new Date(cooldownEndsAt).getTime())
                    ? format(new Date(cooldownEndsAt), 'MMMM dd, yyyy')
                    : 'N/A'}
                </p>
              </div>
            )}

            {duplicateType === 'SIMILAR_PHONE' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-left">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Note:</span> The phone numbers are similar but not identical. 
                  This could be a typo or a different person. Please verify before continuing.
                </p>
              </div>
            )}

            {duplicateType === 'SIMILAR_NAME' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-left">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Note:</span> A customer with a similar name exists. 
                  This could be the same person or a family member. Please verify before continuing.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 flex gap-3">
            {!canSubmit ? (
              <>
                <button
                  onClick={onCancel}
                  className="flex-1 btn-secondary"
                >
                  Close
                </button>
                {onContactSupport && (
                  <button
                    onClick={onContactSupport}
                    className="flex-1 btn-primary"
                  >
                    Contact Support
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={onCancel}
                  className="flex-1 btn-secondary"
                >
                  Cancel Submission
                </button>
                <button
                  onClick={onConfirm}
                  className="flex-1 btn-primary"
                >
                  Confirm & Continue
                </button>
              </>
            )}
          </div>

          {!canSubmit && (
            <p className="mt-4 text-xs text-gray-500 text-center">
              Duplicate submissions help maintain lead quality and protect buyers from purchasing the same lead multiple times.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

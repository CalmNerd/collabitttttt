// 'use client';

// import React, { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { useAuthStore } from '@/stores/authStore';
// import { authApi } from '@/lib/api/';
// import { Button } from '@/components/ui/button';
// import { Modal } from '@/components/ui/';
// import { UserRole } from '@/lib/types/auth';

// interface RoleSelectorProps {
//   isOpen: boolean;
//   onClose?: () => void;
// }

// export const RoleSelector: React.FC<RoleSelectorProps> = ({ isOpen, onClose }) => {
//   const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const { selectRole, user } = useAuthStore();
//   const router = useRouter();

//   const roles = [
//     {
//       id: 'user' as UserRole,
//       title: 'User',
//       description: 'Browse and discover content',
//       icon: '👤',
//     },
//     {
//       id: 'influencer' as UserRole,
//       title: 'Influencer',
//       description: 'Apply for campaigns and showcase your work',
//       icon: '🌟',
//     },
//     {
//       id: 'brand' as UserRole,
//       title: 'Brand',
//       description: 'Launch campaigns and hire influencers',
//       icon: '🏢',
//     },
//   ];

//   const handleRoleSelect = async () => {
//     if (!selectedRole) return;

//     setIsLoading(true);
//     try {
//       await authApi.selectRole(selectedRole);
//       selectRole(selectedRole);
      
//       // Redirect based on role
//       const redirectPaths = {
//         user: '/user',
//         influencer: '/influencer',
//         brand: '/brand',
//       };
      
//       router.push(redirectPaths[selectedRole]);
//     } catch (error) {
//       console.error('Error selecting role:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <Modal
//       isOpen={isOpen}
//       onClose={() => {}} // Prevent closing until role is selected
//       title="Select Your Role"
//       size="md"
//     >
//       <div className="space-y-4">
//         <p className="text-gray-600 text-center">
//           Choose how you want to use our platform
//         </p>
        
//         <div className="space-y-3">
//           {roles.map((role) => (
//             <div
//               key={role.id}
//               className={`p-4 border rounded-lg cursor-pointer transition-colors ${
//                 selectedRole === role.id
//                   ? 'border-blue-500 bg-blue-50'
//                   : 'border-gray-200 hover:border-gray-300'
//               }`}
//               onClick={() => setSelectedRole(role.id)}
//             >
//               <div className="flex items-center space-x-3">
//                 <span className="text-2xl">{role.icon}</span>
//                 <div>
//                   <h3 className="font-medium text-gray-900">{role.title}</h3>
//                   <p className="text-sm text-gray-500">{role.description}</p>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="flex justify-center pt-4">
//           <Button
//             onClick={handleRoleSelect}
//             disabled={!selectedRole}
//             isLoading={isLoading}
//             className="w-full"
//           >
//             Continue as {selectedRole && roles.find(r => r.id === selectedRole)?.title}
//           </Button>
//         </div>
//       </div>
//     </Modal>
//   );
// };
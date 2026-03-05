export const getStatusSteps = (status) => {
  const steps = [
    { key: 'pending', label: 'Chờ nhận' },
    { key: 'accepted', label: 'Đã nhận' },
    { key: 'picked_up', label: 'Đã lấy' },
    { key: 'completed', label: 'Hoàn thành' },
  ];
  
  const currentIndex = steps.findIndex(s => s.key === status);
  
  return steps.map((step, index) => ({
    ...step,
    isCompleted: index <= currentIndex,
    isCurrent: index === currentIndex,
  }));
};

const getStatusSteps = (status) => {
  const steps = [
    { key: 'pending', label: 'Tạo đơn' },
    { key: 'accepted', label: 'Tài xế nhận' },
    { key: 'picked_up', label: 'Lấy hàng' },
    { key: 'in_transit', label: 'Đang giao' },
    { key: 'completed', label: 'Hoàn thành' },
  ];
  
  const currentIndex = steps.findIndex(s => s.key === status);
  
  return steps.map((step, index) => ({
    ...step,
    isCompleted: index <= currentIndex,
    isCurrent: index === currentIndex,
  }));
};

export default getStatusSteps;

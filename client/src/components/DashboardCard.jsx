const DashboardCard = ({ title, value, icon: Icon, color = 'primary', subtitle }) => {
  const colorMap = {
    primary: 'bg-blue-50 text-primary',
    success: 'bg-green-50 text-success',
    danger: 'bg-red-50 text-danger',
    warning: 'bg-yellow-50 text-yellow-600',
  };

  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-3 rounded-xl ${colorMap[color]}`}>
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};

export default DashboardCard;

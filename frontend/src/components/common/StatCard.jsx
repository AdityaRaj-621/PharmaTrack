
function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/8 hover:border-white/20 transition-all duration-300">

      {/* Card Header */}
      <div className="flex items-center justify-between mb-8">

        <p className="font-mono text-[10px] tracking-[0.2em] text-gray-400 uppercase">
          {title}
        </p>

        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
          <Icon size={17} className="text-gray-300" strokeWidth={1.5} />
        </div>

      </div>

      {/* Value */}
      <h2 className="font-serif text-4xl text-white">
        {value}
      </h2>

      {/* Description */}
      <p className="font-mono text-[10px] text-gray-500 mt-3 tracking-wide">
        {description}
      </p>

    </div>
  );
}

export default StatCard;

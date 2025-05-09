const Transaction = ({
  height = 24,
  width = 24,
  color,
  fill = "#6c6d6b",
  stroke,
  ...props
}: {
  height?: number | string;
  width?: number | string;
  color?: string;
  fill?: string;
  stroke?: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 100 100"
    fill={color ?? fill}
    {...props}
  >
    <path
      stroke={stroke ?? color ?? "#6c6d6b"}
      d="M86.51 18.91L13.33 46.22c-3.19 1.19-3.54 5.57-.58 7.25l13.54 7.67c1.35.77 3.02.68 4.29-.21l37.58-26.56c.53-.38 1.12.38.63.81l-31.02 26.5h0l-1.89 1.62-2.31 1.97h0l-1.98 1.69 6.34 1.55-.02-.78L59.7 80.07c2.09 1.18 4.75.28 5.68-1.94l23.74-56.52c.69-1.65-.93-3.33-2.61-2.7z"
    />
    <path
      stroke={stroke ?? color ?? "#6c6d6b"}
      d="M35.75 66.49l7.03 3.98-8.86 10.05c-1.25 1.42-3.59.53-3.58-1.37l.07-9.58c.02-2.72 2.97-4.42 5.34-3.08z"
    />
  </svg>
);

export default Transaction;

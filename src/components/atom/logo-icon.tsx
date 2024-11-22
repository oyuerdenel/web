const LogoIcon = ({
  height = 48,
  width = 48,
  fill,
  ...props
}: {
  height: number;
  width: number;
  fill?: string;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 48 48"
    {...props}
  >
    <g transform="translate(-139.5 -182) scale(2.36 2.4)">
      <path
        fill={fill}
        fillRule="nonzero"
        d="M67.286,76.2l1.58,2.731-4.927,8.541h5.917l1.58,2.731H59.2l1.58-2.731,2.463-4.284L67.286,76.2Zm12,14-4.043-6.988-2.463-4.284L71.2,76.2l-1.58,2.731-2.463,4.284L65.064,86.8H68.2l2.972-5.141L76.1,90.2ZM61.155,93.6H77.3l-1.553-2.731-2.463-4.284L71.2,83l-1.58,2.731,2.972,5.141H62.734Z"
      />
    </g>
  </svg>
);

export default LogoIcon;

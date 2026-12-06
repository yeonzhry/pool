import styled from 'styled-components';

// Visually hidden, still read by screen readers
const SrOnly = styled.span`
  position: absolute;
  width: .0625rem; height: .0625rem;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  margin: -.0625rem;
`;

export default SrOnly;

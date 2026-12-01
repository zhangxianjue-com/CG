#include <iostream>
#include <glm/glm.hpp>

int main()
{
    glm::vec2 v2(1.0f, 2.0f);             // 二维：x, y
    glm::vec3 v3(1.0f, 2.0f, 3.0f);       // 三维：x, y, z
    glm::vec4 v4(1.0f, 2.0f, 3.0f, 4.0f); // 四维：x, y, z, w

    std::cout << "v2 = (" << v2.x << ", " << v2.y << ")\n";
    std::cout << "v3 = (" << v3.x << ", " << v3.y << ", " << v3.z << ")\n";
    std::cout << "v4 = (" << v4.x << ", " << v4.y << ", " << v4.z << ", " << v4.w << ")\n";
    return 0;
}
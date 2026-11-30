#include <iostream>
#include <glm/glm.hpp>


int main()
{
    glm::vec2 v1(1.0f, 2.0f);
    glm::vec3 v2(1.0f, 2.0f, 3.0f);
    glm::vec4 v4(1.0f, 2.0f, 3.0f, 4.0f);   // 四维向量：x y z w
    std::cout << "v1: " << v1.x << ", " << v1.y << std::endl;
    std::cout << "v2: " << v2.x << ", " << v2.y << ", " << v2.z << std::endl;
    std::cout << "v4: " << v4.x << ", " << v4.y << ", " << v4.z << ", " << v4.w << std::endl;
    std::cin.get();  // 等按一下回车再退出
    return 0;
}
